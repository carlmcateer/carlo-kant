import { useSyncExternalStore } from "react";
import { book } from "../data";
import { addMissingCards, emptyProgress, parseProgress, type Progress } from "./progress";

// The app was once called Caro-Cant. These keys keep that name, because changing them would lose saved progress.
export const STORAGE_KEY = "caro-cant-progress-v2";
/** Version 1 used this key. It is read once and left alone, so a tab still running the old app cannot clash. */
export const OLD_STORAGE_KEY = "caro-cant-progress";
/** Data that could not be read is kept here instead of being overwritten. */
export const UNREADABLE_KEY = "caro-cant-progress-unreadable";

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

export function createStore(storage: Storage | null) {
  let canSave = storage !== null;
  let progress = load();
  const listeners = new Set<() => void>();

  function load(): Progress {
    let text: string | null = null;
    try {
      text = storage?.getItem(STORAGE_KEY) ?? storage?.getItem(OLD_STORAGE_KEY) ?? null;
      if (text === null) return emptyProgress();
      return addMissingCards(parseProgress(text), book, new Date());
    } catch {
      try {
        if (text !== null) storage?.setItem(UNREADABLE_KEY, text);
      } catch {
        canSave = false;
      }
      return emptyProgress();
    }
  }

  const notify = () => listeners.forEach((listener) => listener());

  return {
    get: () => progress,
    canSave: () => canSave,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    update(change: (old: Progress) => Progress) {
      progress = addMissingCards(change(progress), book, new Date());
      try {
        storage?.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch {
        canSave = false;
      }
      notify();
    },
    /** Picks up changes made in another tab. */
    reload() {
      progress = load();
      notify();
    },
  };
}

function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const store = createStore(typeof window === "undefined" ? null : browserStorage());

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY || e.key === null) store.reload();
  });
}

export const useProgress = (): Progress => useSyncExternalStore(store.subscribe, store.get);
export const useCanSave = (): boolean => useSyncExternalStore(store.subscribe, store.canSave);
