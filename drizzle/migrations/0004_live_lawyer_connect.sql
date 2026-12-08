ALTER TABLE public.lawyers ADD COLUMN IF NOT EXISTS is_affiliate boolean NOT NULL DEFAULT false;

CREATE TABLE public.lawyer_presence (
  lawyer_id uuid PRIMARY KEY REFERENCES public.lawyers(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  practice_areas text[] NOT NULL DEFAULT '{}',
  is_affiliate boolean NOT NULL DEFAULT false,
  is_available boolean NOT NULL DEFAULT false,
  channels text[] NOT NULL DEFAULT '{text}',
  last_seen timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.lawyer_presence TO anon;
GRANT SELECT, INSERT, UPDATE ON public.lawyer_presence TO authenticated;
GRANT ALL ON public.lawyer_presence TO service_role;
ALTER TABLE public.lawyer_presence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone sees presence" ON public.lawyer_presence FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Lawyer inserts own presence" ON public.lawyer_presence FOR INSERT TO authenticated
  WITH CHECK (lawyer_id IN (SELECT id FROM public.current_lawyer_active));
CREATE POLICY "Lawyer updates own presence" ON public.lawyer_presence FOR UPDATE TO authenticated
  USING (lawyer_id IN (SELECT id FROM public.current_lawyer_active))
  WITH CHECK (lawyer_id IN (SELECT id FROM public.current_lawyer_active));

CREATE OR REPLACE FUNCTION public.fill_lawyer_presence() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  SELECT full_name, practice_areas, is_affiliate INTO NEW.display_name, NEW.practice_areas, NEW.is_affiliate
  FROM public.lawyers WHERE id = NEW.lawyer_id;
  IF NOT (NEW.channels <@ ARRAY['text','phone','video']) OR cardinality(NEW.channels) = 0 THEN
    RAISE EXCEPTION 'Invalid channels';
  END IF;
  NEW.last_seen := now();
  RETURN NEW;
END $$;
CREATE TRIGGER fill_lawyer_presence BEFORE INSERT OR UPDATE ON public.lawyer_presence FOR EACH ROW EXECUTE FUNCTION public.fill_lawyer_presence();

CREATE TABLE public.live_consults (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL DEFAULT auth.uid(),
  client_name text NOT NULL,
  client_phone text NOT NULL DEFAULT '',
  other_parties text NOT NULL DEFAULT '',
  question text NOT NULL,
  channel text NOT NULL CHECK (channel IN ('text','phone','video')),
  is_emergency boolean NOT NULL DEFAULT false,
  requested_lawyer_id uuid REFERENCES public.lawyers(id),
  lawyer_id uuid REFERENCES public.lawyers(id),
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','in_progress','completed','cancelled','declined')),
  meeting_link text NOT NULL DEFAULT '',
  started_at timestamptz,
  ended_at timestamptz,
  billable_minutes integer NOT NULL DEFAULT 0,
  billing_status text NOT NULL DEFAULT 'none' CHECK (billing_status IN ('none','bill_pending','paid')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.live_consults TO authenticated;
GRANT ALL ON public.live_consults TO service_role;
ALTER TABLE public.live_consults ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Client or lawyers read" ON public.live_consults FOR SELECT TO authenticated
  USING (client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.current_lawyer_active)
    OR EXISTS (SELECT 1 FROM public.current_user_roles WHERE role = 'admin'));
CREATE POLICY "Client creates own" ON public.live_consults FOR INSERT TO authenticated
  WITH CHECK (client_id = auth.uid() AND status = 'waiting' AND lawyer_id IS NULL AND started_at IS NULL AND billable_minutes = 0 AND billing_status = 'none');
CREATE POLICY "Client or lawyers update" ON public.live_consults FOR UPDATE TO authenticated
  USING (client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.current_lawyer_active))
  WITH CHECK (client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.current_lawyer_active));

CREATE OR REPLACE FUNCTION public.guard_live_consult() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE my_lawyer uuid; mins integer;
BEGIN
  SELECT id INTO my_lawyer FROM public.current_lawyer_active LIMIT 1;
  IF my_lawyer IS NULL OR (OLD.client_id = auth.uid() AND my_lawyer IS DISTINCT FROM OLD.lawyer_id AND OLD.status <> 'waiting') THEN
    -- client: may only cancel a waiting request or end their own call
    IF NEW.client_id <> OLD.client_id OR NEW.lawyer_id IS DISTINCT FROM OLD.lawyer_id OR NEW.billing_status <> OLD.billing_status
       OR NEW.billable_minutes <> OLD.billable_minutes OR NEW.is_emergency <> OLD.is_emergency OR NEW.started_at IS DISTINCT FROM OLD.started_at
       OR NEW.meeting_link <> OLD.meeting_link THEN
      RAISE EXCEPTION 'Not permitted';
    END IF;
    IF NEW.status <> OLD.status AND NOT ((OLD.status = 'waiting' AND NEW.status = 'cancelled') OR (OLD.status = 'in_progress' AND NEW.status = 'completed')) THEN
      RAISE EXCEPTION 'Not permitted';
    END IF;
  ELSE
    IF OLD.status = 'waiting' AND NEW.status = 'in_progress' THEN
      NEW.lawyer_id := my_lawyer; NEW.started_at := now();
    ELSIF OLD.status = 'waiting' AND NEW.status = 'declined' THEN NULL;
    ELSIF OLD.lawyer_id = my_lawyer AND OLD.status = 'in_progress' AND NEW.status IN ('in_progress','completed') THEN NULL;
    ELSE RAISE EXCEPTION 'Not permitted';
    END IF;
    NEW.client_id := OLD.client_id; NEW.is_emergency := OLD.is_emergency;
    NEW.billable_minutes := OLD.billable_minutes; NEW.billing_status := OLD.billing_status;
  END IF;
  IF NEW.status = 'completed' AND OLD.status = 'in_progress' THEN
    NEW.ended_at := now();
    mins := GREATEST(0, CEIL(EXTRACT(EPOCH FROM (NEW.ended_at - NEW.started_at)) / 60.0)::int - 15);
    NEW.billable_minutes := mins;
    NEW.billing_status := CASE WHEN mins > 0 THEN 'bill_pending' ELSE 'none' END;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_live_consult BEFORE UPDATE ON public.live_consults FOR EACH ROW EXECUTE FUNCTION public.guard_live_consult();

CREATE TABLE public.live_consult_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consult_id uuid NOT NULL REFERENCES public.live_consults(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL DEFAULT auth.uid(),
  sender_role text NOT NULL CHECK (sender_role IN ('client','lawyer')),
  body text NOT NULL CHECK (length(body) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.live_consult_messages TO authenticated;
GRANT ALL ON public.live_consult_messages TO service_role;
ALTER TABLE public.live_consult_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read messages" ON public.live_consult_messages FOR SELECT TO authenticated
  USING (consult_id IN (SELECT id FROM public.live_consults));
CREATE POLICY "Participants send messages" ON public.live_consult_messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = auth.uid() AND (
    (sender_role = 'client' AND consult_id IN (SELECT id FROM public.live_consults WHERE client_id = auth.uid() AND status = 'in_progress'))
    OR (sender_role = 'lawyer' AND consult_id IN (SELECT c.id FROM public.live_consults c WHERE c.status = 'in_progress' AND c.lawyer_id IN (SELECT id FROM public.current_lawyer_active)))));

CREATE OR REPLACE FUNCTION public.limit_free_questions() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE c public.live_consults; asked integer;
BEGIN
  IF NEW.sender_role <> 'client' THEN RETURN NEW; END IF;
  SELECT * INTO c FROM public.live_consults WHERE id = NEW.consult_id;
  IF c.is_emergency THEN RETURN NEW; END IF;
  SELECT count(*) INTO asked FROM public.live_consult_messages WHERE consult_id = NEW.consult_id AND sender_role = 'client';
  IF asked >= 2 OR now() - c.started_at > interval '15 minutes' THEN
    RAISE EXCEPTION 'FREE_LIMIT_REACHED';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER limit_free_questions BEFORE INSERT ON public.live_consult_messages FOR EACH ROW EXECUTE FUNCTION public.limit_free_questions();