export interface NavigationState {
  isNavigating: boolean;
  navigatingSlug: string | null;
  progress: number;
}

export type NavigationAction =
  | { type: "START"; slug: string | null }
  | { type: "TICK"; progress: number }
  | { type: "COMPLETE" }
  | { type: "RESET" };

export const INITIAL_NAVIGATION_STATE: NavigationState = {
  isNavigating: false,
  navigatingSlug: null,
  progress: 0,
};

export function navigationReducer(
  state: NavigationState,
  action: NavigationAction,
): NavigationState {
  switch (action.type) {
    case "START":
      return {
        isNavigating: true,
        navigatingSlug: action.slug,
        progress: 22,
      };
    case "TICK":
      if (!state.isNavigating) return state;
      return {
        ...state,
        progress: Math.min(90, Math.max(state.progress, action.progress)),
      };
    case "COMPLETE":
      return {
        isNavigating: false,
        navigatingSlug: null,
        progress: 100,
      };
    case "RESET":
      return INITIAL_NAVIGATION_STATE;
  }
}

export interface ClickEventLike {
  button?: number;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

/**
 * Returns true if the click is a standard left-click without modifier keys
 * that will trigger an in-app Next.js client navigation.
 */
export function isPlainLeftClick(event: ClickEventLike): boolean {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }
  if (typeof event.button === "number" && event.button !== 0) {
    return false;
  }
  return true;
}
