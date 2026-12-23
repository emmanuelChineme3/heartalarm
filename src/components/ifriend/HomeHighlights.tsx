import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  BellRing,
  ChevronRight,
  Heart,
  HeartPulse,
  House,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createRingLink } from "@/lib/ifriend/ringFriends";
import { isNativeApp } from "@/lib/ifriend/native";
import { useRingsLeft } from "@/lib/ifriend/rings";

const ringCategories = [
  { id: "love", num: "1", label: "Love", icon: Heart, color: "text-primary" },
  { id: "friend", num: "2", label: "Friend", icon: UsersRound, color: "text-neon-cyan" },
  { id: "family", num: "3", label: "Family", icon: House, color: "text-neon-violet" },
] as const;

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

    reader.onerror = () => {
      reject(new Error("Couldn't read the Story image."));
    };

    reader.readAsDataURL(blob);
  });
}

async function loadHeartlinkPoster(): Promise<Blob> {
  const response = await fetch("/heartlink-story-1.png");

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
      const link = await createRingLink("", "");

      if (!link) {
        throw new Error("We couldn't create your Heartlink right now.");
      }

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
          text: link,
          files: [uri],
          dialogTitle: "Share your Heartlink",
        });

        toast.success("Your Heartlink is ready to share!");
        return;
      }

      // Browser fallback: share directly when image sharing is supported.
      if (
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        typeof File !== "undefined"
      ) {
        const file = new File(
          [storyBlob],
          "heartlink-story.png",
          { type: "image/png" },
        );

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "Heart Alarm",
            text: link,
            files: [file],
          });

          toast.success("Your Heartlink is ready to share!");
          return;
        }
      }

      throw new Error(
        "Direct poster sharing is unavailable on this device. Please use the Heart Alarm Android app.",
      );
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't share your Heartlink.",
      );
    } finally {
      setSharing(false);
    }
  }

  return (
    <section className="space-y-3" aria-label="Heart Alarm actions">
      {/* 1. Share Heartlink on Stories Card */}
      <article className="relative isolate overflow-hidden rounded-3xl border border-primary/70 bg-gradient-to-br from-primary/25 via-card/90 to-card p-3.5 shadow-glow sm:p-4 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-tr from-primary/15 via-transparent to-neon-violet/20"
        />

        <div className="mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-full brand-gradient text-primary-foreground shadow-glow border border-white/20">
          <HeartPulse className="h-5 w-5 heart-pulse" />
        </div>

        <h1 className="text-base font-extrabold leading-tight sm:text-lg">
          Share Your <span className="brand-text">Heartlink on Stories</span>
        </h1>

        <p className="mt-0.5 text-xs font-bold text-foreground sm:text-sm">
          See who truly loves you! 💕
        </p>

        <Button
          type="button"
          disabled={sharing}
          onClick={shareHeartlink}
          className="mt-2.5 h-11 w-full rounded-full brand-gradient px-4 text-sm font-extrabold text-primary-foreground shadow-glow hover:opacity-95 flex items-center justify-between"
        >
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-dashed border-white/90 text-xs font-bold leading-none">
              +
            </span>
            <span>
              {sharing ? "Preparing your Heartlink…" : "Post to Stories"}
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 opacity-90" />
        </Button>

        <p className="mt-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
          Share on Snapchat, WhatsApp or Instagram
        </p>
      </article>

      {/* 2. Ring Who You Love Card */}
      <article className="relative overflow-hidden rounded-3xl border border-neon-violet/70 bg-gradient-to-br from-neon-violet/20 via-card/90 to-card p-3.5 shadow-glow sm:p-4">
        <div className="flex items-center justify-center gap-1.5 text-center">
          <Heart className="h-5 w-5 fill-primary text-primary heart-pulse" />
          <h2 className="text-base font-extrabold brand-text sm:text-lg">
            Ring Who You Love
          </h2>
        </div>

        <p className="mt-0.5 text-center text-xs text-foreground/80">
          Use your 3 daily rings to ring someone special.
        </p>

        <div
          className="mt-2.5 grid grid-cols-3 gap-2"
          role="group"
          aria-label="Choose who to ring"
        >
          {ringCategories.map(({ id, num, label, icon: Icon, color }) => {
            const selected = selectedCategory === id;

            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedCategory(id)}
                className={`flex flex-col items-center justify-center rounded-2xl border px-2 py-2 transition-all ${
                  selected
                    ? "border-primary/80 bg-primary/20 shadow-glow"
                    : "border-border/70 bg-background/40 hover:bg-background/70"
                }`}
              >
                <Icon className={`h-5 w-5 ${color}`} />
                <span className="mt-1 text-sm font-extrabold text-foreground">
                  {num}
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        <Button
          asChild
          disabled={ringsLeft <= 0}
          className="mt-2.5 h-11 w-full rounded-full brand-gradient px-4 text-sm font-extrabold text-primary-foreground shadow-glow hover:opacity-95 flex items-center justify-between"
        >
          <Link to="/ring" aria-label="Ring someone from your contacts">
            <span className="flex items-center gap-2">
              <BellRing className="h-4 w-4 shrink-0" />
              <span>+ Ring Someone</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 opacity-90" />
          </Link>
        </Button>
      </article>
    </section>
  );
}
