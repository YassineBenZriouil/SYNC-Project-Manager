import { useSyncExternalStore } from "react";

/**
 * One shared theme state for the whole app (YBZ theme switching pattern).
 *
 * - Stored in localStorage `theme` as "dark" | "light" | "auto"; dark when
 *   nothing is stored.
 * - The effective theme is the `.light` class on <html> (no class = dark).
 *   The inline script in index.html applies it before first paint; this
 *   module reads that class on load, so React never disagrees with the page.
 * - Every component that calls `useTheme()` subscribes to the same store, so
 *   toggling in one place updates every toggle, the hero and the grid.
 */

export type ThemeSetting = "dark" | "light" | "auto";
export type Theme = "dark" | "light";

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();
const lightQuery = window.matchMedia?.("(prefers-color-scheme: light)");

const readSetting = (): ThemeSetting => {
    let stored: string | null = null;
    try {
        stored = localStorage.getItem(STORAGE_KEY);
    } catch {
        stored = null;
    }
    return stored === "light" || stored === "auto" ? stored : "dark";
};

const resolve = (setting: ThemeSetting): Theme =>
    setting === "auto" ? (lightQuery?.matches ? "light" : "dark") : setting;

let setting: ThemeSetting = readSetting();
let theme: Theme = document.documentElement.classList.contains("light")
    ? "light"
    : resolve(setting);

const apply = () => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.style.colorScheme = theme;
    document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", theme === "light" ? "#f5f5f7" : "#000000");
};

const emit = () => listeners.forEach((listener) => listener());

lightQuery?.addEventListener("change", () => {
    if (setting !== "auto") return;
    theme = resolve(setting);
    apply();
    emit();
});

apply();

export const setThemeSetting = (next: ThemeSetting): void => {
    setting = next;
    theme = resolve(next);
    try {
        localStorage.setItem(STORAGE_KEY, next);
    } catch {
        /* storage may be unavailable (private mode); the class still applies */
    }
    apply();
    emit();
};

/** Flip between dark and light; from Auto, pick the opposite of what is showing. */
export const toggleTheme = (): void =>
    setThemeSetting(theme === "dark" ? "light" : "dark");

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

/** The effective theme ("dark" | "light"), shared by every caller. */
export default function useTheme(): Theme {
    return useSyncExternalStore(subscribe, () => theme);
}

/** Current value of a CSS custom property on <html> (e.g. "--c-text-1"). */
export const readToken = (name: string): string =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();
