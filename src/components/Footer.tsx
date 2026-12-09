"use client";

import React, { useEffect, useState } from "react";
import { Download, ExternalLink, Github, Mountain } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function Footer() {
  const { t } = usePreferences();
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      setInstalled(true);
    }
    setInstallPrompt(null);
  };

  return (
    <footer className="border-t border-white/70 bg-white/70 backdrop-blur-md dark:border-teal-300/15 dark:bg-[#06111E]/80">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        {/* Left: Developer Branding + Install App */}
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 sm:justify-start">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1E2E] dark:text-slate-200">
            <Mountain className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#2DD4BF]" />
            <span>{t.footerBuiltBy}</span>
            <a
              href="https://ajrass.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0369A1] underline-offset-4 transition-colors hover:text-[#DC2626] hover:underline dark:text-[#38BDF8] dark:hover:text-[#2DD4BF]"
            >
              <span>Ajrass Tajemouti</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </span>

          <a
            href="https://github.com/tajemouti"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ajrass Tajemouti on GitHub"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white/85 px-2.5 py-1 font-medium text-[#0F1E2E] transition-colors hover:border-[#0284C7]/50 hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-[#2DD4BF]/50 dark:hover:text-[#2DD4BF]"
          >
            <Github className="h-3 w-3" />
            <span>@tajemouti</span>
          </a>

          {installPrompt && !installed && (
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0284C7]/30 bg-[#0284C7]/10 px-2.5 py-1 font-semibold text-[#0369A1] transition-colors hover:bg-[#0284C7] hover:text-white dark:border-[#2DD4BF]/35 dark:bg-[#2DD4BF]/10 dark:text-[#2DD4BF] dark:hover:bg-[#2DD4BF] dark:hover:text-[#06111E]"
            >
              <Download className="h-3 w-3" />
              <span>{t.installApp}</span>
            </button>
          )}
        </div>

        {/* Right: Concise Open-Meteo Attribution */}
        <p className="text-center text-[11px] text-slate-500 dark:text-slate-400 sm:text-right">
          {t.footerDataAttribution}
        </p>
      </div>
    </footer>
  );
}
