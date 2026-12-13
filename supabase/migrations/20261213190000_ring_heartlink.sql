-- Anonymous Heartlink rings: one independently attributable ring per visitor.
-- This migration must be applied to Supabase only after the matching frontend
-- changes are committed and tested.

CREATE TABLE IF NOT EXISTS public.heartlink_ring_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ring_link_id uuid NOT NULL REFERENCES public.ring_links(id) ON DELETE CASCADE,
  alarm_id uuid NOT NULL REFERENCES public.heart_alarms(id) ON DELETE CASCADE,
  visitor_id uuid NOT NULL,
  claimed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT heartlink_ring_events_link_visitor_unique
    UNIQUE (ring_link_id, visitor_id)
);

CREATE INDEX IF NOT EXISTS heartlink_ring_events_created_at_idx
  ON public.heartlink_ring_events (ring_link_id, created_at DESC);

ALTER TABLE public.heartlink_ring_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.heartlink_ring_events FROM anon, authenticated;
GRANT ALL ON public.heartlink_ring_events TO service_role;

-- Public RPC: record a ring for this specific visitor.
CREATE OR REPLACE FUNCTION public.ring_heartlink(
  _token text,
  _visitor_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  rl public.ring_links%ROWTYPE;
  existing_event public.heartlink_ring_events%ROWTYPE;
  new_alarm_id uuid;
  recent_count integer;
BEGIN
  IF _token IS NULL OR length(_token) < 8 OR length(_token) > 200
     OR _visitor_id IS NULL THEN
    RAISE EXCEPTION 'INVALID_RING_LINK';
  END IF;

  SELECT * INTO rl
  FROM public.ring_links
  WHERE token = _token;

  IF rl.id IS NULL OR rl.sender_id IS NULL THEN
    RAISE EXCEPTION 'RING_LINK_NOT_FOUND';
  END IF;

  -- Serialize attempts against this link before checking its rate limit.
  PERFORM pg_advisory_xact_lock(hashtextextended(rl.id::text, 0));

  -- A repeat visit from the same browser returns its original ring.
  SELECT * INTO existing_event
  FROM public.heartlink_ring_events
  WHERE ring_link_id = rl.id
    AND visitor_id = _visitor_id;

  IF existing_event.id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'success', true,
      'alarm_id', existing_event.alarm_id
    );
  END IF;

  SELECT count(*) INTO recent_count
  FROM public.heartlink_ring_events
  WHERE ring_link_id = rl.id
    AND created_at > now() - interval '24 hours';

  IF recent_count >= 50 THEN
    RAISE EXCEPTION 'RING_LINK_RATE_LIMIT';
  END IF;

  INSERT INTO public.heart_alarms (sender_id, receiver_id, kind)
  VALUES (NULL, rl.sender_id, 'manual')
  RETURNING id INTO new_alarm_id;

  INSERT INTO public.heartlink_ring_events (
    ring_link_id,
    alarm_id,
    visitor_id
  )
  VALUES (
    rl.id,
    new_alarm_id,
    _visitor_id
  );

  RETURN jsonb_build_object(
    'success', true,
    'alarm_id', new_alarm_id
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.ring_heartlink(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ring_heartlink(text, uuid)
  TO anon, authenticated;

-- Authenticated signup attribution: attach the original anonymous ring
-- to the account that proves it created that visitor ID.
CREATE OR REPLACE FUNCTION public.claim_heartlink_ring(
  _token text,
  _visitor_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  uid uuid := auth.uid();
  event_row public.heartlink_ring_events%ROWTYPE;
  link_owner uuid;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF _token IS NULL OR _visitor_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT e.* INTO event_row
  FROM public.heartlink_ring_events e
  JOIN public.ring_links rl ON rl.id = e.ring_link_id
  WHERE rl.token = _token
    AND e.visitor_id = _visitor_id
  FOR UPDATE OF e;

  IF event_row.id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT sender_id INTO link_owner
  FROM public.ring_links
  WHERE token = _token;

  -- The owner cannot claim their own link as a visitor.
  IF link_owner IS NULL OR link_owner = uid THEN
    RETURN NULL;
  END IF;

  -- A visitor ID can only be claimed by one account.
  IF event_row.claimed_by IS NOT NULL
     AND event_row.claimed_by <> uid THEN
    RETURN NULL;
  END IF;

  UPDATE public.heartlink_ring_events
  SET claimed_by = uid
  WHERE id = event_row.id
    AND (claimed_by IS NULL OR claimed_by = uid);

  -- Attribute the original alarm. Do not create a second alarm.
  UPDATE public.heart_alarms
  SET sender_id = uid
  WHERE id = event_row.alarm_id
    AND receiver_id = link_owner
    AND sender_id IS NULL;

  RETURN event_row.alarm_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.claim_heartlink_ring(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_heartlink_ring(text, uuid)
  TO authenticated;
