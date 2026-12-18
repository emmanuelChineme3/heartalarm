import { notifyHeartlinkRing } from "@/lib/ifriend/heartlink-push.functions";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { playHeartAlarm } from "@/lib/ifriend/alarmSound";
import {
  getOrCreateHeartlinkVisitorId,
  savePendingHeartlink,
} from "@/lib/ifriend/ringFriends";

export const Route = createFileRoute("/r/$token")({
  component: WebRing,
  head: () => ({
    meta: [
      { title: "Someone wants you to ring them 💗" },
      {
        name: "description",
        content:
          "Tap Ring Me to send a Heart Alarm and let them know you truly care.",
      },
      { property: "og:title", content: "Someone wants you to ring them 💗" },
      {
        property: "og:description",
        content: "Ring them with Heart Alarm 💗",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

type RingLink = {
  contact_name: string | null;
  message: string | null;
};

function WebRing() {
  const { token } = Route.useParams();
  const navigate = useNavigate();

  const [started, setStarted] = useState(false);
  const [sending, setSending] = useState(false);
  const [ringed, setRinged] = useState(false);
  const [ringError, setRingError] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["ring-link", token],
    queryFn: async (): Promise<RingLink | null> => {
      const { data, error } = await (supabase as any).rpc(
        "get_ring_link",
        { _token: token }
      );

      if (error) throw error;

      const link = Array.isArray(data) ? data[0] : data;
      return (link as RingLink) ?? null;
    },
  });

  // Play the Heart Alarm while the ring request is being processed.
  useEffect(() => {
    if (!started || ringed) return;

    let stop = playHeartAlarm(3);

    try {
      navigator.vibrate?.([220, 140, 160, 380, 220, 140]);
    } catch {
      // Vibration is optional.
    }

    const loop = window.setInterval(() => {
      stop = playHeartAlarm(3);
    }, 4200);

    return () => {
      window.clearInterval(loop);
      stop();
    };
  }, [started, ringed]);

  async function ringMe() {
    if (sending || ringed) return;

    setStarted(true);
    setSending(true);
    setRingError("");

    try {
      const visitorId = getOrCreateHeartlinkVisitorId();

      const { data: result, error } = await (supabase as any).rpc(
        "ring_heartlink",
        {
          _token: token,
          _visitor_id: visitorId,
        }
      );

      if (error) throw error;

      if (!result?.success || !result?.alarm_id) {
  throw new Error("Your ring could not be confirmed. Please try again.");
}

try {
  await notifyHeartlinkRing({
    data: {
      token,
      visitorId,
      alarmId: result.alarm_id,
    },
  });
} catch (pushError) {
  console.error("Heartlink push notification failed:", pushError);
}

setRinged(true);
    } catch (error: any) {
      setRingError(
        error?.message || "Something went wrong. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  function join() {
    try {
      savePendingHeartlink(token);
    } catch {
      // Local storage may be unavailable.
    }

    navigate({ to: "/auth" });
  }

  const forName = data?.contact_name;

  return (
    <main
      className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-y-auto px-6 py-10 text-center"
      style={{
        background:
          "linear-gradient(180deg,#a7ecec 0%,#c9e9ef 30%,#ffd4e0 65%,#ffc2d4 100%)",
      }}
    >
      <h1
        className="text-2xl font-extrabold tracking-tight text-white"
        style={{ textShadow: "0 2px 20px rgba(255,255,255,0.55)" }}
      >
        Heart Alarm
      </h1>

      <div className="relative flex h-[290px] w-[290px] items-center justify-center">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="absolute rounded-full border border-white/55"
            style={{
              width: 120 + i * 52,
              height: 120 + i * 52,
              animation: `haRing 2.4s ease-out ${i * 0.6}s infinite`,
              opacity: 0.9 - i * 0.15,
            }}
          />
        ))}

        <div
          className="relative flex h-[148px] w-[148px] items-center justify-center overflow-hidden rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, #ff89a8 0%, #ff5c8a 45%, #e83f75 100%)",
            boxShadow:
              "0 20px 50px rgba(232,63,117,0.55), 0 0 60px rgba(255,92,138,0.55)",
            animation: "haBeat 1.1s ease-in-out infinite",
          }}
        >
          <Heart
            className="h-[68px] w-[68px] text-white"
            fill="currentColor"
          />
        </div>
      </div>

      <div className="w-full max-w-sm space-y-6 pb-4">
        {isLoading ? (
          <p className="text-lg font-bold text-white">
            Opening your Heartlink...
          </p>
        ) : isError || !data ? (
          <div className="space-y-4">
            <p className="text-xl font-extrabold text-white">
              This Heartlink is unavailable.
            </p>
            <p className="text-sm text-white/85">
              The link may be invalid or no longer available.
            </p>
          </div>
        ) : ringed ? (
          <div className="animate-in fade-in-0 slide-in-from-bottom-4 space-y-5">
            <div>
              <Sparkles className="mx-auto mb-3 h-10 w-10 text-white" />

              <p
                className="text-2xl font-extrabold leading-snug text-white"
                style={{
                  textShadow: "0 2px 16px rgba(255,255,255,0.5)",
                }}
              >
                Thanks for ringing me! 💗
              </p>

              <p className="mt-3 text-base font-semibold text-white">
                Now I know you truly care.
              </p>

              <p className="mt-3 text-sm text-white/90">
                Your Heart Alarm has been sent successfully.
                Join Heart Alarm and discover more ways to connect.
              </p>
            </div>

            <Button
              onClick={join}
              size="lg"
              className="w-full rounded-full bg-white/95 px-8 py-6 text-base font-bold text-[#e83f75] shadow-lg hover:bg-white"
            >
              💗 Join Heart Alarm
            </Button>

            <p className="text-xs text-white/80">
              Your ring has been recorded.
            </p>
          </div>
        ) : (
          <>
            <div>
              <p
                className="text-2xl font-extrabold leading-snug text-white"
                style={{
                  textShadow: "0 2px 16px rgba(255,255,255,0.5)",
                }}
              >
                {forName
                  ? `If you truly care about ${forName}, ring the alarm!`
                  : "If you truly care, ring the alarm!"}
              </p>

              <p className="mt-3 text-sm text-white/90">
                Let them know you're thinking about them. One tap sends your
                Heart Alarm.
              </p>
            </div>

            <Button
              onClick={ringMe}
              size="lg"
              disabled={sending}
              className="w-full rounded-full bg-white/95 px-8 py-6 text-base font-bold text-[#e83f75] shadow-lg transition hover:bg-white disabled:opacity-70"
            >
              <Heart className="mr-2 h-5 w-5" fill="currentColor" />
              {sending ? "Sending your ring..." : "💗 Ring Me"}
            </Button>

            {ringError && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-white">
                  {ringError}
                </p>

                <Button
                  onClick={ringMe}
                  disabled={sending}
                  variant="outline"
                  className="rounded-full border-white/70 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  Try Again
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes haRing {
          0%   { transform: scale(0.6); opacity: 0.9; }
          80%  { opacity: 0.15; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes haBeat {
          0%,100% { transform: scale(1); }
          25%     { transform: scale(1.08); }
          40%     { transform: scale(0.98); }
          60%     { transform: scale(1.05); }
        }
      `}</style>
    </main>
  );
}
