-- Client update (Dec 2026): roster-lawyer RLS, memberships, client intake review,
-- live lawyer connect, Stripe subscriptions/purchases. Source: drizzle/migrations
-- 0000-0010 from the client's Lovable project, applied here as one migration.
-- 0008 is adapted: public.subscriptions already exists in this project (with one
-- live subscriber), so it is altered instead of created.

-- ===== drizzle 0000 =====

CREATE OR REPLACE FUNCTION private.current_lawyer_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.lawyers WHERE user_id = auth.uid() AND is_active = true LIMIT 1
$$;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.current_lawyer_id() TO authenticated;

CREATE POLICY "Lawyers view assigned consultations" ON public.consultations
  FOR SELECT TO authenticated USING (lawyer_id = private.current_lawyer_id());
CREATE POLICY "Lawyers update assigned consultations" ON public.consultations
  FOR UPDATE TO authenticated USING (lawyer_id = private.current_lawyer_id())
  WITH CHECK (lawyer_id = private.current_lawyer_id());

CREATE POLICY "Lawyers view their clients profiles" ON public.profiles
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.consultations c
    WHERE c.user_id = profiles.user_id AND c.lawyer_id = private.current_lawyer_id()));

CREATE POLICY "Lawyers update their own assignments" ON public.lawyer_case_assignments
  FOR UPDATE TO authenticated USING (lawyer_id = private.current_lawyer_id())
  WITH CHECK (lawyer_id = private.current_lawyer_id());

CREATE POLICY "Lawyers update their own profile" ON public.lawyers
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Auto-link a lawyer record to a new account with the same email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'client');

  UPDATE public.lawyers SET user_id = NEW.id
  WHERE user_id IS NULL AND lower(email) = lower(NEW.email);
  IF FOUND THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'lawyer')
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;


-- ===== drizzle 0001 =====
-- Replace security-definer function calls inside RLS policies with caller-scoped views.
-- The private.has_role / private.is_lawyer helpers stay locked to service_role only,
-- but policies no longer need to execute them, so signed-in and signed-out reads work again.

create or replace view public.current_user_roles as
  select ur.role
  from public.user_roles ur
  where ur.user_id = auth.uid();

create or replace view public.current_lawyer_active as
  select l.id
  from public.lawyers l
  where l.user_id = auth.uid()
    and l.is_active = true;

GRANT SELECT ON public.current_user_roles TO anon, authenticated;
GRANT ALL ON public.current_user_roles TO service_role;
GRANT SELECT ON public.current_lawyer_active TO anon, authenticated;
GRANT ALL ON public.current_lawyer_active TO service_role;

-- analytics_events
DROP POLICY IF EXISTS "Admins can view analytics" ON public.analytics_events;
CREATE POLICY "Admins can view analytics" ON public.analytics_events FOR SELECT TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- blog_posts
DROP POLICY IF EXISTS "Admins can manage blog posts" ON public.blog_posts;
CREATE POLICY "Admins can manage blog posts" ON public.blog_posts FOR ALL TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- case_analyses
DROP POLICY IF EXISTS "Admins can view all case analyses" ON public.case_analyses;
CREATE POLICY "Admins can view all case analyses" ON public.case_analyses FOR SELECT TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- community_referrals
DROP POLICY IF EXISTS "Admins can delete referrals" ON public.community_referrals;
CREATE POLICY "Admins can delete referrals" ON public.community_referrals FOR DELETE TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));
DROP POLICY IF EXISTS "Admins can update referrals" ON public.community_referrals;
CREATE POLICY "Admins can update referrals" ON public.community_referrals FOR UPDATE TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));
DROP POLICY IF EXISTS "Admins can view all referrals" ON public.community_referrals;
CREATE POLICY "Admins can view all referrals" ON public.community_referrals FOR SELECT TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- consultations
DROP POLICY IF EXISTS "Admins can view all consultations" ON public.consultations;
CREATE POLICY "Admins can view all consultations" ON public.consultations FOR SELECT TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- contract_templates
DROP POLICY IF EXISTS "Admins can manage templates" ON public.contract_templates;
CREATE POLICY "Admins can manage templates" ON public.contract_templates FOR ALL TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- faqs
DROP POLICY IF EXISTS "Admins can manage FAQs" ON public.faqs;
CREATE POLICY "Admins can manage FAQs" ON public.faqs FOR ALL TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- lawyer_case_assignments
DROP POLICY IF EXISTS "Admins can manage all assignments" ON public.lawyer_case_assignments;
CREATE POLICY "Admins can manage all assignments" ON public.lawyer_case_assignments FOR ALL TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- lawyer_referral_requests
DROP POLICY IF EXISTS "Admins can update referral requests" ON public.lawyer_referral_requests;
CREATE POLICY "Admins can update referral requests" ON public.lawyer_referral_requests FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));
DROP POLICY IF EXISTS "Admins can view all referral requests" ON public.lawyer_referral_requests;
CREATE POLICY "Admins can view all referral requests" ON public.lawyer_referral_requests FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- lawyers
DROP POLICY IF EXISTS "Admins can manage lawyers" ON public.lawyers;
CREATE POLICY "Admins can manage lawyers" ON public.lawyers FOR ALL TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- monthly_reports
DROP POLICY IF EXISTS "Admins can manage reports" ON public.monthly_reports;
CREATE POLICY "Admins can manage reports" ON public.monthly_reports FOR ALL TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));
DROP POLICY IF EXISTS "Lawyers can view reports" ON public.monthly_reports;
CREATE POLICY "Lawyers can view reports" ON public.monthly_reports FOR SELECT TO public
  USING (EXISTS (SELECT 1 FROM public.current_lawyer_active));

-- price_match_requests
DROP POLICY IF EXISTS "Only admins can view price match requests" ON public.price_match_requests;
CREATE POLICY "Only admins can view price match requests" ON public.price_match_requests FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- profiles
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- reviews
DROP POLICY IF EXISTS "Admins can manage reviews" ON public.reviews;
CREATE POLICY "Admins can manage reviews" ON public.reviews FOR ALL TO public
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- user_roles
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));
DROP POLICY IF EXISTS "Only admins can delete roles" ON public.user_roles;
CREATE POLICY "Only admins can delete roles" ON public.user_roles FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));
DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;
CREATE POLICY "Only admins can insert roles" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));
DROP POLICY IF EXISTS "Only admins can update roles" ON public.user_roles;
CREATE POLICY "Only admins can update roles" ON public.user_roles FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role))
  WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles cur WHERE cur.role = 'admin'::app_role));

-- ===== drizzle 0002 =====
CREATE TABLE public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  plan TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.memberships TO authenticated;
GRANT ALL ON public.memberships TO service_role;

ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own membership"
ON public.memberships
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins manage memberships"
ON public.memberships
FOR ALL
TO authenticated
USING (EXISTS (SELECT 1 FROM public.current_user_roles WHERE role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles WHERE role = 'admin'));

-- ===== drizzle 0003 =====
CREATE TABLE public.client_intakes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
 status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','needs_information','conflict_cleared','compliance_review','ready_for_engagement','closed')),
 details jsonb NOT NULL, identity jsonb, client_message text NOT NULL DEFAULT '', version text NOT NULL DEFAULT '2026-10-21',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.client_intakes TO authenticated;
GRANT ALL ON public.client_intakes TO service_role;
ALTER TABLE public.client_intakes ENABLE ROW LEVEL SECURITY;
CREATE POLICY intake_read ON public.client_intakes FOR SELECT TO authenticated USING (user_id=auth.uid() OR EXISTS (SELECT 1 FROM public.current_user_roles WHERE role='admin'));
CREATE POLICY intake_insert ON public.client_intakes FOR INSERT TO authenticated WITH CHECK (user_id=auth.uid() AND status='submitted' AND identity IS NULL AND client_message='');
CREATE POLICY intake_update ON public.client_intakes FOR UPDATE TO authenticated USING (user_id=auth.uid() OR EXISTS (SELECT 1 FROM public.current_user_roles WHERE role='admin')) WITH CHECK (user_id=auth.uid() OR EXISTS (SELECT 1 FROM public.current_user_roles WHERE role='admin'));
CREATE INDEX client_intakes_owner ON public.client_intakes(user_id,created_at DESC);
CREATE TABLE public.intake_reviews (
 intake_id uuid PRIMARY KEY REFERENCES public.client_intakes(id), notes text NOT NULL DEFAULT '', conflict_checked boolean NOT NULL DEFAULT false,
 identification_checked boolean NOT NULL DEFAULT false, verification text NOT NULL DEFAULT 'pending' CHECK (verification IN ('pending','not_required','exempt','completed')),
 verification_record text NOT NULL DEFAULT '', organization_checked boolean NOT NULL DEFAULT false, third_party_checked boolean NOT NULL DEFAULT false,
 funds_checked boolean NOT NULL DEFAULT false, monitoring_record text NOT NULL DEFAULT '', reviewed_by uuid, reviewed_at timestamptz
);
GRANT SELECT, INSERT, UPDATE ON public.intake_reviews TO authenticated;
GRANT ALL ON public.intake_reviews TO service_role;
ALTER TABLE public.intake_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY review_admin ON public.intake_reviews FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.current_user_roles WHERE role='admin')) WITH CHECK (EXISTS (SELECT 1 FROM public.current_user_roles WHERE role='admin'));
CREATE TABLE public.intake_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), intake_id uuid NOT NULL REFERENCES public.client_intakes(id), actor_id uuid NOT NULL,
 action text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.intake_events TO authenticated;
GRANT ALL ON public.intake_events TO service_role;
ALTER TABLE public.intake_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY events_admin ON public.intake_events FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.current_user_roles WHERE role='admin'));
CREATE OR REPLACE FUNCTION public.guard_client_intake() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE staff boolean; r public.intake_reviews;
BEGIN
 SELECT EXISTS(SELECT 1 FROM public.current_user_roles WHERE role='admin') INTO staff;
 IF jsonb_typeof(NEW.details) IS DISTINCT FROM 'object' OR length(NEW.details::text)>20000 OR NEW.details->>'consent' IS DISTINCT FROM 'true' OR coalesce(length(trim(NEW.details->>'legalName')),0)<2 OR coalesce(length(trim(NEW.details->>'email')),0)<3 OR coalesce(length(trim(NEW.details->>'phone')),0)<7 OR coalesce(length(trim(NEW.details->>'area')),0)=0 OR coalesce(length(trim(NEW.details->>'jurisdiction')),0)=0 OR NEW.details->>'purpose' NOT IN ('membership','matter','both') OR NEW.details->>'clientType' NOT IN ('individual','organization') THEN RAISE EXCEPTION 'Incomplete intake details'; END IF;
 IF NEW.details->>'clientType'='organization' AND (coalesce(length(trim(NEW.details->>'organization')),0)=0 OR coalesce(length(trim(NEW.details->>'authority')),0)=0) THEN RAISE EXCEPTION 'Organization and authority required'; END IF;
 IF jsonb_typeof(NEW.details->'parties') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Party list required'; END IF;
 IF (jsonb_array_length(NEW.details->'parties')=0 AND NEW.details->>'noOtherParties' IS DISTINCT FROM 'true') OR (jsonb_array_length(NEW.details->'parties')>0 AND NEW.details->>'noOtherParties'='true') THEN RAISE EXCEPTION 'Confirm parties'; END IF;
 IF NEW.identity IS NOT NULL AND (jsonb_typeof(NEW.identity) IS DISTINCT FROM 'object' OR length(NEW.identity::text)>30000 OR NEW.identity->>'accuracy' IS DISTINCT FROM 'true' OR coalesce(length(trim(NEW.identity->>'address')),0)<8 OR coalesce(length(trim(NEW.identity->>'occupation')),0)<2) THEN RAISE EXCEPTION 'Incomplete identification details'; END IF;
 IF TG_OP='INSERT' THEN
  IF NEW.user_id IS DISTINCT FROM auth.uid() OR NEW.status<>'submitted' OR NEW.identity IS NOT NULL OR NEW.client_message<>'' THEN RAISE EXCEPTION 'Requests begin with conflict review'; END IF;
 ELSE
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.created_at IS DISTINCT FROM OLD.created_at OR NEW.version IS DISTINCT FROM OLD.version THEN RAISE EXCEPTION 'Intake ownership and version are immutable'; END IF;
  IF NOT staff THEN
   IF NEW.client_message IS DISTINCT FROM OLD.client_message THEN RAISE EXCEPTION 'Staff message is protected'; END IF;
   IF OLD.status='needs_information' AND OLD.identity IS NULL AND NEW.status='submitted' AND NEW.identity IS NULL THEN NULL;
   ELSIF (OLD.status='conflict_cleared' OR (OLD.status='needs_information' AND OLD.identity IS NOT NULL)) AND NEW.status='compliance_review' AND NEW.identity IS NOT NULL AND NEW.details IS NOT DISTINCT FROM OLD.details THEN NULL;
   ELSE RAISE EXCEPTION 'Only requested intake information may be submitted'; END IF;
  END IF;
  IF NEW.status IN ('conflict_cleared','ready_for_engagement') AND NEW.status IS DISTINCT FROM OLD.status THEN
   SELECT * INTO r FROM public.intake_reviews WHERE intake_id=NEW.id;
   IF NOT staff OR r.conflict_checked IS DISTINCT FROM true OR length(trim(coalesce(r.notes,'')))=0 THEN RAISE EXCEPTION 'Recorded human conflict review required'; END IF;
   IF NEW.status='ready_for_engagement' AND (NEW.identity IS NULL OR r.identification_checked IS DISTINCT FROM true OR r.verification='pending' OR r.verification IS NULL OR length(trim(coalesce(r.verification_record,'')))=0 OR r.organization_checked IS DISTINCT FROM true OR r.third_party_checked IS DISTINCT FROM true OR r.funds_checked IS DISTINCT FROM true OR length(trim(coalesce(r.monitoring_record,'')))=0) THEN RAISE EXCEPTION 'Complete the identification and applicable compliance review first'; END IF;
  END IF;
 END IF;
 NEW.updated_at=now(); RETURN NEW;
END $$;
CREATE TRIGGER guard_client_intake BEFORE INSERT OR UPDATE ON public.client_intakes FOR EACH ROW EXECUTE FUNCTION public.guard_client_intake();
CREATE OR REPLACE FUNCTION public.audit_client_intake() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.intake_events(intake_id,actor_id,action) VALUES (NEW.id,auth.uid(),CASE WHEN TG_OP='INSERT' THEN 'submitted' WHEN NEW.status IS DISTINCT FROM OLD.status THEN OLD.status||' -> '||NEW.status ELSE 'record updated' END);
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.audit_client_intake() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER audit_client_intake AFTER INSERT OR UPDATE ON public.client_intakes FOR EACH ROW EXECUTE FUNCTION public.audit_client_intake();
CREATE OR REPLACE FUNCTION public.stamp_intake_review() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN NEW.reviewed_by=auth.uid(); NEW.reviewed_at=now(); RETURN NEW; END $$;
CREATE TRIGGER stamp_intake_review BEFORE INSERT OR UPDATE ON public.intake_reviews FOR EACH ROW EXECUTE FUNCTION public.stamp_intake_review();

-- ===== drizzle 0004 =====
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

-- ===== drizzle 0005 =====
CREATE OR REPLACE FUNCTION public.limit_free_questions() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE c public.live_consults; asked integer;
BEGIN
  IF NEW.sender_role <> 'client' THEN RETURN NEW; END IF;
  SELECT * INTO c FROM public.live_consults WHERE id = NEW.consult_id;
  IF c.is_emergency THEN RETURN NEW; END IF;
  -- the opening question counts as question 1
  SELECT count(*) + 1 INTO asked FROM public.live_consult_messages WHERE consult_id = NEW.consult_id AND sender_role = 'client';
  IF asked >= 2 OR now() - c.started_at > interval '15 minutes' THEN
    RAISE EXCEPTION 'FREE_LIMIT_REACHED';
  END IF;
  RETURN NEW;
END $$;

-- ===== drizzle 0006 =====
alter table public.live_consults add column if not exists guest_token uuid;
create index if not exists live_consults_guest_token_idx on public.live_consults (guest_token) where guest_token is not null;

create or replace function public.request_guest_token() returns uuid
language sql stable
set search_path = public
as $$ select nullif(current_setting('request.headers', true)::jsonb ->> 'x-lx-guest-token', '')::uuid $$;

grant execute on function public.request_guest_token() to anon, authenticated;

grant insert (client_name, client_phone, other_parties, question, channel, is_emergency, requested_lawyer_id, guest_token) on public.live_consults to anon;
grant select on public.live_consults to anon;
grant update (status) on public.live_consults to anon;
grant select on public.live_consult_messages to anon;
grant insert (consult_id, sender_role, body) on public.live_consult_messages to anon;

drop policy if exists "Guest creates request" on public.live_consults;
create policy "Guest creates request" on public.live_consults for insert to anon, authenticated
  with check (client_id is null and guest_token is not null and status = 'waiting' and lawyer_id is null
    and started_at is null and billable_minutes = 0 and billing_status = 'none');

drop policy if exists "Guest reads own request" on public.live_consults;
create policy "Guest reads own request" on public.live_consults for select to anon, authenticated
  using (guest_token is not null and guest_token = public.request_guest_token());

drop policy if exists "Guest ends own request" on public.live_consults;
create policy "Guest ends own request" on public.live_consults for update to anon, authenticated
  using (guest_token is not null and guest_token = public.request_guest_token())
  with check (guest_token is not null and guest_token = public.request_guest_token());

drop policy if exists "Guest reads messages" on public.live_consult_messages;
create policy "Guest reads messages" on public.live_consult_messages for select to anon, authenticated
  using (consult_id in (select id from public.live_consults where guest_token is not null and guest_token = public.request_guest_token()));

drop policy if exists "Guest sends messages" on public.live_consult_messages;
create policy "Guest sends messages" on public.live_consult_messages for insert to anon, authenticated
  with check (sender_id is null and sender_role = 'client' and consult_id in (select id from public.live_consults where guest_token is not null and guest_token = public.request_guest_token() and status = 'in_progress'));

-- ===== drizzle 0007 =====
ALTER TABLE public.live_consults ADD COLUMN IF NOT EXISTS deposit_session_id TEXT;

-- ===== drizzle 0008 (adapted) =====
-- Existing table: one row per user, FK to auth.users. The new webhook keeps one row
-- per Stripe subscription (a member can hold a membership and a Contract Library
-- subscription) and may record guest checkouts, so relax both.
ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_user_id_fkey;
DROP INDEX IF EXISTS public.subscriptions_user_id_key;
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS product_id text,
  ADD COLUMN IF NOT EXISTS price_id text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS environment text NOT NULL DEFAULT 'live';
UPDATE public.subscriptions SET status = CASE WHEN is_active THEN 'active' ELSE 'canceled' END;
CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_stripe_subscription_id_key ON public.subscriptions (stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions (user_id);
GRANT SELECT ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  stripe_session_id text not null unique,
  stripe_customer_id text,
  price_id text not null,
  product_name text,
  amount_cents integer,
  currency text default 'cad',
  status text not null default 'paid',
  environment text not null default 'live',
  created_at timestamptz default now()
);
create index if not exists idx_purchases_user_id on public.purchases(user_id);
grant select on public.purchases to authenticated;
grant all on public.purchases to service_role;
alter table public.purchases enable row level security;
drop policy if exists "Users can view own purchases" on public.purchases;
create policy "Users can view own purchases" on public.purchases for select to authenticated using (auth.uid() = user_id);

-- The webhook upserts Contract Library access by Stripe subscription id.
CREATE UNIQUE INDEX IF NOT EXISTS contract_subscriptions_stripe_subscription_id_key ON public.contract_subscriptions (stripe_subscription_id);

-- ===== drizzle 0009 =====
DROP POLICY IF EXISTS "Service can insert analytics events" ON public.analytics_events;
CREATE POLICY "Visitors can log their own analytics events" ON public.analytics_events FOR INSERT TO anon, authenticated
WITH CHECK (
  (user_id IS NULL OR user_id = auth.uid())
  AND length(event_type) BETWEEN 1 AND 100
  AND (event_data IS NULL OR length(event_data::text) <= 5000)
  AND (page_url IS NULL OR length(page_url) <= 2000)
  AND (referrer IS NULL OR length(referrer) <= 2000)
  AND (session_id IS NULL OR length(session_id) <= 200)
);

DROP POLICY IF EXISTS "Anyone can submit referral requests" ON public.lawyer_referral_requests;
CREATE POLICY "Visitors can submit new referral requests" ON public.lawyer_referral_requests FOR INSERT TO anon, authenticated
WITH CHECK (
  coalesce(status,'pending') = 'pending'
  AND matched_lawyer_id IS NULL
  AND ai_recommendations IS NULL
  AND length(trim(full_name)) BETWEEN 1 AND 200
  AND length(email) BETWEEN 3 AND 320 AND position('@' in email) > 1
  AND (phone IS NULL OR length(phone) <= 40)
  AND length(practice_area) BETWEEN 1 AND 200
  AND length(location) BETWEEN 1 AND 200
  AND length(case_description) BETWEEN 1 AND 10000
);

DROP POLICY IF EXISTS "Anyone can insert price match requests" ON public.price_match_requests;
CREATE POLICY "Visitors can submit new price match requests" ON public.price_match_requests FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'pending'
  AND length(trim(full_name)) BETWEEN 1 AND 200
  AND length(email) BETWEEN 3 AND 320 AND position('@' in email) > 1
  AND (phone IS NULL OR length(phone) <= 40)
  AND length(practice_area) BETWEEN 1 AND 200
  AND length(case_description) BETWEEN 1 AND 10000
  AND length(budget_range) <= 200
  AND (scope_details IS NULL OR length(scope_details) <= 10000)
  AND (quoted_amount IS NULL OR length(quoted_amount) <= 100)
  AND (quote_reference IS NULL OR length(quote_reference) <= 500)
);

-- Community rewards are retired; the site no longer submits referrals, so public inserts are closed.
DROP POLICY IF EXISTS "Anyone can submit referrals" ON public.community_referrals;

-- ===== drizzle 0010 =====
ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS payment_intent_id text,
  ADD COLUMN IF NOT EXISTS holiday_promotion text,
  ADD COLUMN IF NOT EXISTS decided_by uuid,
  ADD COLUMN IF NOT EXISTS decided_at timestamptz;
GRANT SELECT ON public.purchases TO authenticated;
GRANT ALL ON public.purchases TO service_role;

-- ===== Carry over memberships from the original Stripe checkout =====
INSERT INTO public.memberships (user_id, plan, is_active)
SELECT user_id, initcap(coalesce(plan, 'essential')), true
FROM public.subscriptions WHERE is_active
ON CONFLICT (user_id) DO NOTHING;
