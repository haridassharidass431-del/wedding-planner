"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ExternalLink,
  Eye,
  Heart,
  MapPin,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SHOWCASE_REELS } from "@/data/catalogPreview";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const compactNumber = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function ReelsFeedClient() {
  const { locale } = useLanguage();
  const feedRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef(new Map<string, HTMLVideoElement>());
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [observedReelId, setObservedReelId] = useState<string | null>(null);
  const [playingReelId, setPlayingReelId] = useState<string | null>(null);
  const [unavailableIds, setUnavailableIds] = useState<string[]>([]);
  const [muted, setMuted] = useState(true);

  const reels = useMemo(() => {
    if (!selectedDistrict) return SHOWCASE_REELS;
    return SHOWCASE_REELS.filter((reel) => reel.district === selectedDistrict);
  }, [selectedDistrict]);

  const activeReelId = reels.some((reel) => reel.id === observedReelId)
    ? observedReelId
    : reels[0]?.id ?? null;
  const videoUrls = useMemo(() => {
    if (!isSupabaseConfigured()) return {};
    const baseUrl = getPublicEnv().supabaseUrl.replace(/\/+$/, "");
    return Object.fromEntries(
      reels.map((reel) => [
        reel.id,
        `${baseUrl}/storage/v1/object/public/vendor-reels/${reel.video_storage_path
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`,
      ])
    );
  }, [reels]);

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = 0;
  }, [selectedDistrict]);

  useEffect(() => {
    const feed = feedRef.current;
    if (!feed || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
            const reelId = (entry.target as HTMLElement).dataset.reelId;
            if (reelId) setObservedReelId(reelId);
          }
        }
      },
      { root: feed, threshold: [0.65] }
    );

    feed.querySelectorAll<HTMLElement>("[data-reel-id]").forEach((slide) => {
      observer.observe(slide);
    });

    return () => observer.disconnect();
  }, [reels]);

  useEffect(() => {
    videoRefs.current.forEach((video, reelId) => {
      video.muted = muted;
      if (reelId !== activeReelId || unavailableIds.includes(reelId)) {
        video.pause();
        return;
      }

      video.play().catch(() => {
        setPlayingReelId((current) => (current === reelId ? null : current));
      });
    });
  }, [activeReelId, muted, unavailableIds, videoUrls]);

  function toggleLike(id: string) {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function togglePlayback(id: string) {
    const video = videoRefs.current.get(id);
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => setPlayingReelId(null));
      return;
    }

    video.pause();
  }

  function markUnavailable(id: string) {
    setUnavailableIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  return (
    <section className="mx-auto w-full max-w-[440px]">
      <header className="mb-2 flex items-center justify-between gap-3 px-1">
        <h1 className="text-lg font-bold text-[#1B1615]">
          {locale === "ta" ? "ரீல்ஸ்" : "Reels"}
        </h1>
        <select
          value={selectedDistrict}
          onChange={(event) => setSelectedDistrict(event.target.value)}
          aria-label={locale === "ta" ? "மாவட்டம்" : "Filter by district"}
          className="max-w-[190px] rounded-full border border-[#E8DBC5] bg-white px-3 py-2 text-xs text-[#1B1615]"
        >
          <option value="">
            {locale === "ta" ? "அனைத்து மாவட்டங்கள்" : "All districts"}
          </option>
          {TAMIL_NADU_DISTRICTS.map((district) => (
            <option key={district.slug} value={district.slug}>
              {locale === "ta" ? district.nameTa : district.nameEn}
            </option>
          ))}
        </select>
      </header>

      {reels.length === 0 ? (
        <div className="flex h-[60dvh] items-center justify-center rounded-2xl bg-white text-sm text-[#5F5551]">
          {locale === "ta"
            ? "இந்த மாவட்டத்தில் ரீல்ஸ் இல்லை."
            : "No reels in this district."}
        </div>
      ) : (
        <div
          ref={feedRef}
          aria-label={locale === "ta" ? "ரீல்ஸ் ஊட்டம்" : "Reels feed"}
          className="reels-feed h-[calc(100dvh-160px)] min-h-[460px] snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-2xl bg-black sm:h-[calc(100dvh-140px)]"
        >
          {reels.map((reel) => {
            const liked = likedIds.includes(reel.id);
            const videoUrl = videoUrls[reel.id];
            const hasVideo = Boolean(videoUrl) && !unavailableIds.includes(reel.id);
            const district = TAMIL_NADU_DISTRICTS.find(
              (item) => item.slug === reel.district
            );
            const districtName = district
              ? locale === "ta"
                ? district.nameTa
                : district.nameEn
              : reel.district;

            return (
              <article
                key={reel.id}
                data-reel-id={reel.id}
                className="relative h-full min-h-[calc(100dvh-160px)] snap-start snap-always overflow-hidden bg-[#1B1615] text-white sm:min-h-[calc(100dvh-140px)]"
              >
                {hasVideo ? (
                  <video
                    ref={(element) => {
                      if (element) videoRefs.current.set(reel.id, element);
                      else videoRefs.current.delete(reel.id);
                    }}
                    src={videoUrl}
                    poster={reel.thumbnail_url ?? undefined}
                    muted={muted}
                    loop
                    playsInline
                    preload="metadata"
                    onPlay={() => setPlayingReelId(reel.id)}
                    onPause={() =>
                      setPlayingReelId((current) =>
                        current === reel.id ? null : current
                      )
                    }
                    onError={() => markUnavailable(reel.id)}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : reel.thumbnail_url ? (
                  <Image
                    src={reel.thumbnail_url}
                    alt={locale === "ta" && reel.title_ta ? reel.title_ta : reel.title_en}
                    fill
                    sizes="(max-width: 640px) 100vw, 440px"
                    className="object-cover"
                    priority={reel.id === reels[0]?.id}
                  />
                ) : null}

                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/85" />

                <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                    <MapPin className="h-3.5 w-3.5" />
                    {districtName}
                  </span>
                  {!hasVideo && (
                    <span className="rounded-full bg-black/45 px-3 py-1.5 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                      {locale === "ta" ? "முன்னோட்டம்" : "Preview"}
                    </span>
                  )}
                </div>

                {hasVideo && (
                  <button
                    type="button"
                    onClick={() => togglePlayback(reel.id)}
                    aria-label={
                      playingReelId === reel.id
                        ? locale === "ta"
                          ? "இடைநிறுத்து"
                          : "Pause reel"
                        : locale === "ta"
                          ? "இயக்கு"
                          : "Play reel"
                    }
                    className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm"
                  >
                    {playingReelId === reel.id ? (
                      <Pause className="h-6 w-6 fill-white" />
                    ) : (
                      <Play className="h-6 w-6 fill-white" />
                    )}
                  </button>
                )}

                <div className="absolute bottom-5 left-4 right-16 text-white">
                  <Link
                    href={`/vendors/${reel.vendor_slug}`}
                    className="inline-flex items-center gap-1 text-sm font-bold hover:underline"
                  >
                    {locale === "ta" ? reel.vendor_name_ta : reel.vendor_name_en}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <h2 className="mt-1 text-sm leading-snug text-white/90">
                    {locale === "ta" && reel.title_ta
                      ? reel.title_ta
                      : reel.title_en}
                  </h2>
                </div>

                <div className="absolute bottom-5 right-3 flex flex-col items-center gap-4">
                  <button
                    type="button"
                    onClick={() => toggleLike(reel.id)}
                    aria-label={locale === "ta" ? "விருப்பம்" : "Like reel"}
                    aria-pressed={liked}
                    className="flex flex-col items-center gap-1 text-white"
                  >
                    <Heart
                      className={`h-7 w-7 drop-shadow ${
                        liked ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                    <span className="text-[11px] font-semibold">
                      {compactNumber.format(reel.likes_count + (liked ? 1 : 0))}
                    </span>
                  </button>

                  <span className="flex flex-col items-center gap-1 text-white">
                    <Eye className="h-6 w-6 drop-shadow" />
                    <span className="text-[11px] font-semibold">
                      {compactNumber.format(reel.views_count)}
                    </span>
                  </span>

                  {hasVideo && (
                    <button
                      type="button"
                      onClick={() => setMuted((previous) => !previous)}
                      aria-label={
                        muted
                          ? locale === "ta"
                            ? "ஒலியை இயக்கு"
                            : "Unmute"
                          : locale === "ta"
                            ? "ஒலியை அணை"
                            : "Mute"
                      }
                      aria-pressed={!muted}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm"
                    >
                      {muted ? (
                        <VolumeX className="h-5 w-5" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
