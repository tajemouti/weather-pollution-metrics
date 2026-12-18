import { describe, expect, it } from "vitest";
import {
  INITIAL_NAVIGATION_STATE,
  isPlainLeftClick,
  navigationReducer,
} from "@/lib/navigation-state";

describe("navigationReducer (instant city card preloader state)", () => {
  it("immediately enters navigating state with slug and initial progress on city click", () => {
    const started = navigationReducer(INITIAL_NAVIGATION_STATE, {
      type: "START",
      slug: "casablanca",
    });

    expect(started.isNavigating).toBe(true);
    expect(started.navigatingSlug).toBe("casablanca");
    expect(started.progress).toBeGreaterThan(0);
    expect(started.progress).toBeLessThan(100);
  });

  it("advances trickle progress while navigating and caps before 100%", () => {
    const started = navigationReducer(INITIAL_NAVIGATION_STATE, {
      type: "START",
      slug: "marrakech",
    });
    const ticked = navigationReducer(started, { type: "TICK", progress: 65 });
    expect(ticked.progress).toBe(65);

    const capped = navigationReducer(ticked, { type: "TICK", progress: 98 });
    expect(capped.progress).toBe(90);
  });

  it("completes and resets cleanly after route transition or error", () => {
    const started = navigationReducer(INITIAL_NAVIGATION_STATE, {
      type: "START",
      slug: "tangier",
    });

    const completed = navigationReducer(started, { type: "COMPLETE" });
    expect(completed.isNavigating).toBe(false);
    expect(completed.navigatingSlug).toBeNull();
    expect(completed.progress).toBe(100);

    const reset = navigationReducer(completed, { type: "RESET" });
    expect(reset).toEqual(INITIAL_NAVIGATION_STATE);
  });

  it("ignores tick actions when not actively navigating", () => {
    const next = navigationReducer(INITIAL_NAVIGATION_STATE, {
      type: "TICK",
      progress: 50,
    });
    expect(next).toEqual(INITIAL_NAVIGATION_STATE);
  });
});

describe("isPlainLeftClick", () => {
  it("returns true for standard left-clicks", () => {
    expect(isPlainLeftClick({ button: 0 })).toBe(true);
    expect(isPlainLeftClick({})).toBe(true);
  });

  it("returns false for modified or non-primary clicks (e.g. open in new tab)", () => {
    expect(isPlainLeftClick({ button: 0, metaKey: true })).toBe(false);
    expect(isPlainLeftClick({ button: 0, ctrlKey: true })).toBe(false);
    expect(isPlainLeftClick({ button: 0, shiftKey: true })).toBe(false);
    expect(isPlainLeftClick({ button: 0, altKey: true })).toBe(false);
    expect(isPlainLeftClick({ button: 1 })).toBe(false);
  });
});
