"use client";

import { useSyncExternalStore } from "react";

export type BookmarkEntry = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: string;
  savedAt: number;
};

export const BOOKMARKS_STORAGE_KEY = "sparky-bookmarks-v1";
export const BOOKMARKS_SYNC_EVENT = "sparky-bookmarks-change";

const EMPTY_BOOKMARKS: BookmarkEntry[] = [];

export function parseBookmarks(raw: string | null): BookmarkEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (b): b is BookmarkEntry =>
          Boolean(b) &&
          typeof b.id === "string" &&
          typeof b.title === "string" &&
          typeof b.href === "string",
      )
      .slice(0, 60);
  } catch {
    return [];
  }
}

let cachedRaw: string | null | undefined;
let cachedParsed: BookmarkEntry[] = EMPTY_BOOKMARKS;

function getBookmarksSnapshot(): BookmarkEntry[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedParsed = parseBookmarks(raw);
    }
    return cachedParsed;
  } catch {
    return EMPTY_BOOKMARKS;
  }
}

function subscribeBookmarks(listener: () => void): () => void {
  const onChange = () => {
    cachedRaw = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === BOOKMARKS_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(BOOKMARKS_SYNC_EVENT, onChange);
  window.addEventListener("sparky-system-store-sync", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(BOOKMARKS_SYNC_EVENT, onChange);
    window.removeEventListener("sparky-system-store-sync", onChange);
  };
}

export function useBookmarks(): BookmarkEntry[] {
  return useSyncExternalStore(subscribeBookmarks, getBookmarksSnapshot, () => EMPTY_BOOKMARKS);
}

export function toggleBookmark(item: Omit<BookmarkEntry, "savedAt">): boolean {
  const current = getBookmarksSnapshot();
  const exists = current.some((b) => b.id === item.id);
  const next = exists
    ? current.filter((b) => b.id !== item.id)
    : [{ ...item, savedAt: Date.now() }, ...current].slice(0, 60);

  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(BOOKMARKS_SYNC_EVENT));
  }
  return !exists;
}

export function removeBookmark(id: string): void {
  const current = getBookmarksSnapshot();
  const next = current.filter((b) => b.id !== id);
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(BOOKMARKS_SYNC_EVENT));
  }
}
