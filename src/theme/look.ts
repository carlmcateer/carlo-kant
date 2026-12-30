import { useSyncExternalStore } from "react";
import { palettes, type Scheme } from "./palettes";

/** Kept apart from progress: it belongs to the device, not to what has been learned. index.html reads it too. */
export const LOOK_KEY = "carlo-kant-look";

export type Look = {
  palette: string;
  mode: "device" | "light" | "dark";
  /** Null follows the device's "reduce motion" setting. */
  animate: boolean | null;
  evalBar: boolean;
};

export const defaultLook: Look = { palette: palettes[0]!.id, mode: "device", animate: null, evalBar: true };

/** Anything unknown falls back to the default, so a bad value can never leave the app unreadable. */
export function parseLook(text: string | null): Look {
  try {
    const { palette, mode, animate, evalBar } = JSON.parse(text ?? "{}");
    return {
      palette: palettes.some((p) => p.id === palette) ? palette : defaultLook.palette,
      mode: mode === "light" || mode === "dark" ? mode : "device",
      animate: typeof animate === "boolean" ? animate : null,
      evalBar: typeof evalBar === "boolean" ? evalBar : defaultLook.evalBar,
    };
  } catch {
    return defaultLook;
  }
}

const variables: Record<keyof Scheme, string> = {
  bg: "--bg",
  surface: "--surface",
  ink: "--ink",
  muted: "--muted",
  line: "--line",
  accent: "--accent",
  onAccent: "--on-accent",
  good: "--good",
  bad: "--bad",
};

let look = defaultLook;
let moving = true;
const listeners = new Set<() => void>();

function apply() {
  const { light, dark, board } = palettes.find((p) => p.id === look.palette)!;
  const root = document.documentElement;
  for (const [name, variable] of Object.entries(variables) as [keyof Scheme, string][]) {
    root.style.setProperty(variable, `light-dark(${light[name]}, ${dark[name]})`);
  }
  root.style.setProperty("--board-light", board.light);
  root.style.setProperty("--board-dark", board.dark);
  root.style.setProperty("--board-ink", board.ink);
  root.style.setProperty("--board-last-move", board.lastMove);
  root.style.setProperty("--board-selected", board.selected);
  root.style.setProperty("--board-hint", board.hint);
  root.style.setProperty("--board-arrow", board.arrow);
  root.style.colorScheme = look.mode === "device" ? "light dark" : look.mode;

  moving = look.animate ?? !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.dataset.motion = moving ? "on" : "off";

  // Colours the phone's status bar to match.
  const isDark = look.mode === "dark" || (look.mode === "device" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? dark.bg : light.bg);
  listeners.forEach((listener) => listener());
}

function read(): Look {
  try {
    return parseLook(window.localStorage.getItem(LOOK_KEY));
  } catch {
    return defaultLook;
  }
}

/** Call once, before the first render. */
export function startLook() {
  look = read();
  apply();
  for (const query of ["(prefers-color-scheme: dark)", "(prefers-reduced-motion: reduce)"]) {
    window.matchMedia(query).addEventListener("change", apply);
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== LOOK_KEY && e.key !== null) return;
    look = read();
    apply();
  });
}

export function changeLook(change: Partial<Look>) {
  look = { ...look, ...change };
  try {
    window.localStorage.setItem(LOOK_KEY, JSON.stringify(look));
  } catch {
    // It still applies until the page is closed.
  }
  apply();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const useLook = (): Look => useSyncExternalStore(subscribe, () => look);
export const useMotion = (): boolean => useSyncExternalStore(subscribe, () => moving);
