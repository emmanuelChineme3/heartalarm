
-- Heartlink anonymous ringing
-- Creates a secure RPC and per-link rate limits.

CREATE TABLE IF NOT EXISTS public.heartlink_ring_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ring_link_id uuid NOT NULL
    REFERENCES public.ring_links(id) ON DELETE CASCADE,
  alarm_id uuid NOT NULL
    REFERENCES public.heart_alarms(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS
  heartlink_ring_events_link_created_idx
ON public.heartlink_ring_events (ring_link_id, created_at DESC);

ALTER TABLE public.heartlink_ring_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.heartlink_ring_events FROM PUBLIC;
REVOKE ALL ON public.heartlink_ring_events FROM anon;
REVOKE ALL ON public.heartlink_ring_events FROM authenticated;

CREATE OR REPLACE FUNCTION public.ring_heartlink(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  rl public.ring_links%ROWTYPE;
  new_alarm_id uuid;
  hourly_count integer;
  daily_count integer;
BEGIN
  IF _token IS NULL OR length(_token) < 8 OR length(_token) > 128 THEN
    RAISE EXCEPTION 'Invalid Heartlink';
  END IF;

  SELECT *
  INTO rl
  FROM public.ring_links
  WHERE token = _token;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or expired Heartlink';
  END IF;

  IF auth.uid() IS NOT NULL AND auth.uid() = rl.sender_id THEN
    RAISE EXCEPTION 'You cannot ring your own Heartlink';
  END IF;

  -- Serialize attempts against this specific link.
  PERFORM pg_advisory_xact_lock(
    hashtextextended(rl.id::text, 0)
  );

  SELECT count(*)::integer
  INTO hourly_count
  FROM public.heartlink_ring_events
  WHERE ring_link_id = rl.id
    AND created_at >= now() - interval '1 hour';

  SELECT count(*)::integer
  INTO daily_count
  FROM public.heartlink_ring_events
  WHERE ring_link_id = rl.id
    AND created_at >= now() - interval '24 hours';

  IF hourly_count >= 5 THEN
    RAISE EXCEPTION 'This Heartlink has reached its hourly ring limit. Try again later.';
  END IF;

  IF daily_count >= 20 THEN
    RAISE EXCEPTION 'This Heartlink has reached its daily ring limit. Try again later.';
  END IF;

  INSERT INTO public.heart_alarms (
    sender_id,
    receiver_id,
    kind
  )
  VALUES (
    NULL,
    rl.sender_id,
    'manual'
  )
  RETURNING id INTO new_alarm_id;

  INSERT INTO public.heartlink_ring_events (
    ring_link_id,
    alarm_id
  )
  VALUES (
    rl.id,
    new_alarm_id
  );

  RETURN jsonb_build_object(
    'success', true,
    'alarm_id', new_alarm_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.ring_heartlink(text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.ring_heartlink(text)
TO anon, authenticated;
