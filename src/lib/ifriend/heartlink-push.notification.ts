import { createServerFn } from "@tanstack/react-start";

/**
 * Sends one push notification for a verified anonymous Heartlink ring.
 * No authentication is required, but the database event must exist.
 */
export const notifyHeartlinkRing = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      token: string;
      visitorId: string;
      alarmId: string;
    }) => input
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { sendFcmMessage } = await import(
      "@/lib/ifriend/fcm.server"
    );

    if (
      !data.token ||
      data.token.length < 8 ||
      data.token.length > 200 ||
      !/^[0-9a-f-]{36}$/i.test(data.visitorId) ||
      !/^[0-9a-f-]{36}$/i.test(data.alarmId)
    ) {
      return { sent: 0 };
    }

    // Verify the Heartlink and retrieve its owner.
    const { data: link } = await supabaseAdmin
      .from("ring_links")
      .select("id, sender_id")
      .eq("token", data.token)
      .maybeSingle();

    if (!link?.id || !link.sender_id) {
      return { sent: 0 };
    }

    // Verify the actual anonymous ring event.
    const { data: event } = await supabaseAdmin
      .from("heartlink_ring_events")
      .select("id, alarm_id, created_at, push_notified_at")
      .eq("ring_link_id", link.id)
      .eq("visitor_id", data.visitorId)
      .eq("alarm_id", data.alarmId)
      .maybeSingle();

    if (!event || event.push_notified_at) {
      return { sent: 0 };
    }

    // Only send for a recent event.
    const age = Date.now() - new Date(event.created_at).getTime();

    if (!Number.isFinite(age) || age < 0 || age > 15 * 60 * 1000) {
      return { sent: 0 };
    }

    // Verify that the alarm belongs to this Heartlink owner.
    const { data: alarm } = await supabaseAdmin
      .from("heart_alarms")
      .select("id, receiver_id, sender_id, kind")
      .eq("id", event.alarm_id)
      .maybeSingle();

    if (
      !alarm ||
      alarm.receiver_id !== link.sender_id ||
      alarm.sender_id !== null ||
      alarm.kind !== "manual"
    ) {
      return { sent: 0 };
    }

    // Find the owner's registered devices.
    const { data: rows } = await supabaseAdmin
      .from("device_tokens")
      .select("token")
      .eq("user_id", link.sender_id);

    const tokens = (rows ?? []).map(
      (row: { token: string }) => row.token
    );

    if (tokens.length === 0) {
      return { sent: 0 };
    }

    // Atomically claim this event so concurrent requests cannot
    // send duplicate notifications.
    const { data: claimed } = await supabaseAdmin
      .from("heartlink_ring_events")
      .update({ push_notified_at: new Date().toISOString() })
      .eq("id", event.id)
      .is("push_notified_at", null)
      .select("id")
      .maybeSingle();

    if (!claimed) {
      return { sent: 0 };
    }

    const { sent, invalid } = await sendFcmMessage(tokens, {
      title: "💗 Heart Alarm",
      body: "Someone rang your Heartlink on Stories! Open to reveal.",
      link: "/?ring=1",
      type: "ring",
    });

    if (invalid.length > 0) {
      await supabaseAdmin
        .from("device_tokens")
        .delete()
        .in("token", invalid);
    }

    // Permit another attempt if FCM could not deliver anything.
    if (sent === 0) {
      await supabaseAdmin
        .from("heartlink_ring_events")
        .update({ push_notified_at: null })
        .eq("id", event.id);
    }

    return { sent };
  });
