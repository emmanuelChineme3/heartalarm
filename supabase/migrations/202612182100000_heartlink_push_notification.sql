-- Track whether an anonymous Heartlink ring has triggered its push.
ALTER TABLE public.heartlink_ring_events
ADD COLUMN IF NOT EXISTS push_notified_at timestamptz;

CREATE INDEX IF NOT EXISTS heartlink_ring_events_push_pending_idx
ON public.heartlink_ring_events (created_at)
WHERE push_notified_at IS NULL;
