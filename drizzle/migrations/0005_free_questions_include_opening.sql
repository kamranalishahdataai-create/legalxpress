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