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