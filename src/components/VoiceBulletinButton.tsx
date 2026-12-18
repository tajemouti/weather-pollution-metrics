"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, Square, Loader2 } from "lucide-react";
import type { CityDetailData } from "@/types/weather";
import { buildSpokenBulletinScript } from "@/lib/broadcast";
import { usePreferences } from "@/components/PreferencesProvider";
import { cn } from "@/lib/utils";

interface VoiceBulletinButtonProps {
  detail: CityDetailData;
}

export function VoiceBulletinButton({ detail }: VoiceBulletinButtonProps) {
  const { locale, units, t } = usePreferences();
  const [status, setStatus] = useState<"idle" | "loading" | "playing">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopPlayback = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setStatus("idle");
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback, locale]);

  const handleToggle = async () => {
    if (status === "playing" || status === "loading") {
      stopPlayback();
      return;
    }

    const script = buildSpokenBulletinScript(detail, locale, units);
    const langPrefix = locale === "ar" ? "ar" : locale === "fr" ? "fr" : "en";

    // 1. Try native SpeechSynthesis if a matching language voice is installed
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(langPrefix),
      );

      if (matchingVoice) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(script);
        utterance.voice = matchingVoice;
        utterance.lang = matchingVoice.lang;
        utterance.rate = locale === "ar" ? 0.96 : 1.0;
        utterance.onstart = () => setStatus("playing");
        utterance.onend = () => setStatus("idle");
        utterance.onerror = () => setStatus("idle");
        setStatus("playing");
        window.speechSynthesis.speak(utterance);
        return;
      }
    }

    // 2. Fallback: Lightweight /api/tts audio stream (ensures Arabic works on every device!)
    setStatus("loading");
    try {
      const chunk = script.slice(0, 195);
      const url = `/api/tts?lang=${langPrefix}&text=${encodeURIComponent(chunk)}`;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onplay = () => setStatus("playing");
      audio.onended = () => setStatus("idle");
      audio.onerror = () => setStatus("idle");
      await audio.play();
    } catch {
      setStatus("idle");
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
        status === "playing"
          ? "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300"
          : "border-sky-200/80 bg-white/85 text-[#0F1E2E] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
      )}
    >
      {status === "loading" ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284C7] dark:text-[#2DD4BF]" />
          <span>{t.voiceLoadingBtn}</span>
        </>
      ) : status === "playing" ? (
        <>
          <Square className="h-3 w-3 fill-current" />
          <span>{t.voiceStopBtn}</span>
        </>
      ) : (
        <>
          <Volume2 className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#2DD4BF]" />
          <span>{t.voiceListenBtn}</span>
        </>
      )}
    </button>
  );
}
