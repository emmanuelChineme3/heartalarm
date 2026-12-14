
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

function downloadStory(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "heartlink-story.png";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      const result = reader.result;

      if (typeof result !== "string") {
        reject(new Error("Couldn't prepare the Story image."));
        return;
      }

      resolve(result.split(",")[1]);
    };

    reader.onerror = () => reject(
      new Error("Couldn't read the Story image.")
    );

    reader.readAsDataURL(blob);
  });
}

async function loadHeartlinkPoster(): Promise<Blob> {
 const response = await fetch("/heartlink-story-1.png"); I 

  if (!response.ok) {
    throw new Error("Couldn't load the Heart Alarm Story poster.");
  }

  return response.blob();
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

    try {
      const link = await createRingLink(
        "",
        "Join Heart Alarm and ring me back 💗",
      );

      if (!link) {
        throw new Error("We couldn't create your Heartlink right now.");
      }

      const text =
        "If you truly love me, ring that button! 💗\nJoin Heart Alarm and ring me back!";

      const storyBlob = await loadHeartlinkPoster();

      if (isNativeApp()) {
        const [{ Filesystem, Directory }, { Share }] = await Promise.all([
          import("@capacitor/filesystem"),
          import("@capacitor/share"),
        ]);

        const base64Data = await blobToBase64(storyBlob);

        const { uri } = await Filesystem.writeFile({
          path: `heartlink-story-${Date.now()}.png`,
          data: base64Data,
          directory: Directory.Cache,
          recursive: true,
        });

        await Share.share({
          title: "Heart Alarm",
          text: `${text}\n${link}`,
          url: link,
          files: [uri],
          dialogTitle: "Share your Heartlink Story",
        });

        toast.success("Your Heart Alarm poster is ready to share!");
        return;
      }

      const file = new File(
        [storyBlob],
        "heartlink-story.png",
        { type: "image/png" },
      );

      if (
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: "Heart Alarm",
          text: `${text}\n${link}`,
          files: [file],
        });

        toast.success("Your Heartlink Story is ready to share!");
      } else if (typeof navigator.share === "function") {
        downloadStory(storyBlob);

        await navigator.share({
          title: "Heart Alarm",
          text: `${text}\n${link}`,
          url: link,
        });

        toast.success("Your poster was downloaded and your Heartlink was shared!");
      } else {
        downloadStory(storyBlob);
        toast.info("Your Story poster was downloaded. Share it from your gallery.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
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
