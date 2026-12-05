import type { ComponentType } from "react";

/**
 * The two layout chunks, each downloaded at most once. App renders them with
 * React.lazy; calling a loader early (while Firebase restores the session,
 * or on the login page) starts the download so the chunk is ready when the
 * layout first renders.
 */
type LayoutModule = { default: ComponentType };

let dashboard: Promise<LayoutModule> | undefined;
let landing: Promise<LayoutModule> | undefined;

export const loadDashboardLayout = (): Promise<LayoutModule> => (dashboard ??= import("./dashboardLayout"));
export const loadLandingLayout = (): Promise<LayoutModule> => (landing ??= import("./landingLayout"));

/**
 * Which shell the last visit on this device ended in (a UI hint, never an
 * auth decision): picks the boot skeleton and which chunk to preload while
 * Firebase restores the session.
 */
const SHELL_KEY = "sync-shell";

export const readShellHint = (): "dashboard" | "landing" => {
    try {
        return localStorage.getItem(SHELL_KEY) === "dashboard" ? "dashboard" : "landing";
    } catch {
        return "landing";
    }
};

export const writeShellHint = (shell: "dashboard" | "landing"): void => {
    try {
        localStorage.setItem(SHELL_KEY, shell);
    } catch {
        /* storage unavailable: the hint is only a preference */
    }
};

/**
 * The board page (with the drag-and-drop library) is its own chunk, so Home
 * and Projects don't wait for it. The dashboard preloads it once idle, and
 * board links preload it on hover/focus.
 */
let board: Promise<LayoutModule> | undefined;
export const loadBoardPage = (): Promise<LayoutModule> => (board ??= import("../site/xtasks"));
