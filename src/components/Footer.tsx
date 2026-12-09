"use client";

import React from "react";
import { ExternalLink, Github, Wind } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";

export function Footer() {
  const { t } = usePreferences();

  return (
    <footer className="border-t border-slate-200/75 bg-white/60 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#060a14]/70">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        {/* Left: Developer Branding */}
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <Wind className="h-3.5 w-3.5 text-sky-500" />
            <span>{t.footerBuiltBy}</span>
            <a
              href="https://ajrass.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-sky-600 underline-offset-4 transition-colors hover:text-sky-500 hover:underline dark:text-sky-400 dark:hover:text-sky-300"
            >
              <span>Ajrass Tajemouti</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </span>

          <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">
            ·
          </span>

          <a
            href="https://github.com/tajemouti"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ajrass Tajemouti on GitHub"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-white/80 px-2 py-0.5 font-medium text-slate-700 transition-colors hover:border-sky-500/40 hover:text-sky-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-500/40 dark:hover:text-sky-400"
          >
            <Github className="h-3 w-3" />
            <span>@tajemouti</span>
          </a>
        </div>

        {/* Right: Concise Open-Meteo Attribution */}
        <p className="text-center text-[11px] text-slate-500 dark:text-slate-400 sm:text-right">
          {t.footerDataAttribution}
        </p>
      </div>
    </footer>
  );
}
