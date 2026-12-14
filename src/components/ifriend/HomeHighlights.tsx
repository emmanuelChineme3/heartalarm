
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowRight,
  BellRing,
  Heart,
  HeartPulse,
  House,
  Share2,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createRingLink } from "@/lib/ifriend/ringFriends";
import { isNativeApp } from "@/lib/ifriend/native";
import { DAILY_RING_LIMIT, useRingsLeft } from "@/lib/ifriend/rings";

const ringCategories = [
  { id: "love", label: "Love", icon: Heart, color: "text-primary" },
  { id: "friend", label: "Friend", icon: UsersRound, color: "text-neon-cyan" },
  { id: "family", label: "Family", icon: House, color: "text-neon-violet" },
] as const;

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";

  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }

  return btoa(binary);
}

function downloadStory(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "heart-alarm-story.png";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function HomeHighlights() {
  const { ringsLeft } = useRingsLeft();
  const [selectedCategory, setSelectedCategory] = useState<string>(
    ringCategories[0].id,
  );
  const [sharing, setSharing] = useState(false);

  async function shareHeartlink() {
    if (sharing) return;
    setSharing(true);
    let storyBlob: Blob | null = null;

    try {
      const link = await createRingLink(
        "",
        "Join Heart Alarm and ring me back 💗",
      );

      if (!link) {
        throw new Error("We couldn't create your Heartlink right now.");
      }

      const text =
        "See who truly loves you! 💗 If you truly care about me, ring the alarm!";

      // Create a vertical 9:16 Story image.
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Couldn't prepare your Story image.");

      const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
      gradient.addColorStop(0, "#172554");
      gradient.addColorStop(0.48, "#9d174d");
      gradient.addColorStop(1, "#e83f75");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1080, 1920);

      // Decorative hearts.
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.font = "150px sans-serif";
      ctx.fillText("♡", 70, 300);
      ctx.fillText("♡", 800, 450);
      ctx.fillText("♡", 120, 1600);
      ctx.fillText("♡", 850, 1700);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";

      ctx.font = "bold 72px sans-serif";
      ctx.fillText("HEART ALARM", 540, 300);

      ctx.font = "bold 112px sans-serif";
      ctx.fillText("WHO TRULY", 540, 650);
      ctx.fillText("LOVES YOU?", 540, 790);

      ctx.font = "180px sans-serif";
      ctx.fillText("💗", 540, 1050);

      ctx.font = "bold 58px sans-serif";
      ctx.fillText("If you truly care about me,", 540, 1300);
      ctx.fillText("RING THE ALARM!", 540, 1390);

      ctx.font = "42px sans-serif";
      ctx.fillText("Tap the link and ring me 💕", 540, 1530);

      ctx.font = "bold 48px sans-serif";
      ctx.fillText("Ring Who You Love", 540, 1770);

      storyBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error("Couldn't create your Story image."));
        }, "image/png");
      });

      const file = new File([storyBlob], "heart-alarm-story.png", {
        type: "image/png",
      });
      const shareText = `${text}\n${link}`;

      if (isNativeApp()) {
        const [{ Directory, Filesystem }, { Share }] = await Promise.all([
          import("@capacitor/filesystem"),
          import("@capacitor/share"),
        ]);
        const { uri } = await Filesystem.writeFile({
          path: `heart-alarm-story-${Date.now()}.png`,
          data: await blobToBase64(storyBlob),
          directory: Directory.Cache,
        });

        await Share.share({
          title: "Heart Alarm",
          text: shareText,
          url: link,
          files: [uri],
          dialogTitle: "Share your Heartlink",
        });

        toast.success("Your Heart Alarm Story is ready to share!");
      } else if (
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: "Heart Alarm",
          text: shareText,
          files: [file],
        });

        toast.success("Your Heart Alarm Story is ready to share!");
      } else if (typeof navigator.share === "function") {
        await navigator.share({
          title: "Heart Alarm",
          text: shareText,
          url: link,
        });

        toast.success("Heartlink sharing opened");
      } else {
        downloadStory(storyBlob);
        toast.info("Story image downloaded. Share it from your gallery.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      if (!isNativeApp() && storyBlob) {
        downloadStory(storyBlob);
        toast.info("Sharing didn't open, so your Story image was downloaded.");
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't share your Heartlink",
      );
    } finally {
      setSharing(false);
    }
  }

  return (
    <section className="space-y-4" aria-label="Heart Alarm actions">
      <article className="relative isolate overflow-hidden rounded-2xl border border-primary/70 bg-gradient-to-br from-primary/25 via-neon-violet/20 to-card p-4 shadow-glow sm:p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-tr from-primary/15 via-transparent to-neon-violet/20"
        />

        <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full brand-gradient text-primary-foreground shadow-glow">
          <HeartPulse className="h-7 w-7 heart-pulse" />
        </div>

        <div className="text-center">
          <h1 className="text-xl font-extrabold leading-tight sm:text-2xl">
            Share Your <span className="brand-text">Heartlink on Stories</span>
          </h1>

          <p className="mt-1 text-base font-bold text-foreground sm:text-lg">
            See who truly loves you! 💕
          </p>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-foreground/90">
            Post your Heartlink on your WhatsApp, Snapchat, Instagram or other
            social media stories and let your friends ring you!
          </p>
        </div>

        <Button
          type="button"
          size="lg"
          disabled={sharing}
          onClick={shareHeartlink}
          className="mt-4 h-auto min-h-12 w-full whitespace-normal rounded-full brand-gradient px-4 py-3 text-sm font-extrabold text-primary-foreground shadow-glow hover:opacity-95 sm:text-base"
        >
          <Share2 className="h-5 w-5 shrink-0" />
          <span>
            {sharing
              ? "Preparing your Heartlink…"
              : "Share Your Heartlink on Stories"}
          </span>
          {!sharing && <ArrowRight className="h-5 w-5 shrink-0" />}
        </Button>
      </article>

      <article className="relative overflow-hidden rounded-2xl border border-neon-violet/70 bg-gradient-to-br from-primary/20 via-neon-violet/25 to-card p-4 shadow-glow sm:p-5">
        <div className="flex flex-wrap items-center justify-center gap-2 text-center">
          <Heart className="h-7 w-7 fill-primary text-primary heart-pulse" />
          <h2 className="text-xl font-extrabold brand-text sm:text-2xl">
            Ring Who You Love
          </h2>
        </div>

        <p className="mt-1 text-center text-sm text-foreground/90 sm:text-base">
          Use your 3 daily rings to ring someone special.
        </p>

        <p className="mt-2 text-center text-xs font-semibold text-primary">
          {ringsLeft} of {DAILY_RING_LIMIT} rings left today
        </p>

        <div
          className="mt-3 grid grid-cols-3 gap-2"
          role="group"
          aria-label="Choose who to ring"
        >
          {ringCategories.map(({ id, label, icon: Icon, color }) => {
            const selected = selectedCategory === id;

            return (
              <Button
                key={id}
                type="button"
                variant="outline"
                aria-pressed={selected}
                onClick={() => setSelectedCategory(id)}
                className={`h-auto min-h-20 min-w-0 flex-col gap-1 rounded-xl border-border bg-background/35 px-2 py-2 text-foreground hover:bg-primary/10 ${
                  selected
                    ? "border-primary bg-primary/10 shadow-glow"
                    : ""
                }`}
              >
                <Icon className={`h-7 w-7 ${color}`} />
                <span className="text-xs font-bold sm:text-sm">
                  {label}
                </span>
              </Button>
            );
          })}
        </div>

        <Button
          asChild
          size="lg"
          disabled={ringsLeft <= 0}
          className="mt-3 h-auto min-h-12 w-full rounded-full brand-gradient px-4 py-3 text-base font-extrabold text-primary-foreground shadow-glow hover:opacity-95"
        >
          <Link to="/ring" aria-label="Ring someone from your contacts">
            <BellRing className="h-5 w-5" />
            <span>+ Ring Someone</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
        </Button>
      </article>
    </section>
  );
}
