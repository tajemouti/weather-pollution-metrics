"use client";

import React, {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  INITIAL_NAVIGATION_STATE,
  navigationReducer,
} from "@/lib/navigation-state";

interface NavigationProgressContextValue {
  isNavigating: boolean;
  navigatingSlug: string | null;
  progress: number;
  startNavigation: (slug?: string | null) => void;
  stopNavigation: () => void;
}

const NavigationProgressContext =
  createContext<NavigationProgressContextValue | null>(null);

const SAFETY_TIMEOUT_MS = 12_000;

function RouteChangeWatcher({ onRouteReady }: { onRouteReady: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  useEffect(() => {
    onRouteReady();
  }, [pathname, searchKey, onRouteReady]);

  return null;
}

export function NavigationProgressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(
    navigationReducer,
    INITIAL_NAVIGATION_STATE,
  );
  const trickleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (trickleRef.current) {
      clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const stopNavigation = useCallback(() => {
    clearTimers();
    if (!activeRef.current) {
      dispatch({ type: "RESET" });
      return;
    }
    activeRef.current = false;
    dispatch({ type: "COMPLETE" });
    resetTimerRef.current = setTimeout(() => {
      dispatch({ type: "RESET" });
    }, 260);
  }, [clearTimers]);

  const startNavigation = useCallback(
    (slug: string | null = null) => {
      clearTimers();
      activeRef.current = true;
      dispatch({ type: "START", slug });

      let current = 22;
      trickleRef.current = setInterval(() => {
        current = Math.min(88, current + Math.max(2, (90 - current) * 0.18));
        dispatch({ type: "TICK", progress: current });
      }, 220);

      safetyTimerRef.current = setTimeout(() => {
        stopNavigation();
      }, SAFETY_TIMEOUT_MS);
    },
    [clearTimers, stopNavigation],
  );

  useEffect(() => {
    const handlePopState = () => {
      stopNavigation();
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      clearTimers();
    };
  }, [stopNavigation, clearTimers]);

  const visible = state.isNavigating || state.progress > 0;

  return (
    <NavigationProgressContext.Provider
      value={{
        isNavigating: state.isNavigating,
        navigatingSlug: state.navigatingSlug,
        progress: state.progress,
        startNavigation,
        stopNavigation,
      }}
    >
      <Suspense fallback={null}>
        <RouteChangeWatcher onRouteReady={stopNavigation} />
      </Suspense>

      {/* Slim Top Navigation Progress Bar */}
      <div
        aria-hidden={!visible}
        className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3px] overflow-hidden"
      >
        <div
          className="h-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#DC2626] shadow-[0_0_10px_rgba(2,132,199,0.55)] transition-all duration-200 ease-out motion-reduce:transition-none dark:from-[#2DD4BF] dark:via-[#38BDF8] dark:to-[#818CF8] dark:shadow-[0_0_10px_rgba(45,212,191,0.65)]"
          style={{
            width: `${state.progress}%`,
            opacity: visible ? 1 : 0,
          }}
        />
      </div>

      {children}
    </NavigationProgressContext.Provider>
  );
}

export function useNavigationProgress(): NavigationProgressContextValue {
  const ctx = useContext(NavigationProgressContext);
  if (!ctx) {
    throw new Error(
      "useNavigationProgress must be used within NavigationProgressProvider",
    );
  }
  return ctx;
}
