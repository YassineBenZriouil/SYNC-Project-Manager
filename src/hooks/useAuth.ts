import { useSyncExternalStore } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../connection/app";
import { syncLegacyLoggedInUser } from "../connection/authDB";
import { clearCache } from "../connection/cache";

export type AuthState = {
    /** The signed-in Firebase user, or null. */
    user: User | null;
    /** True until Firebase has restored (or ruled out) a persisted session. */
    loading: boolean;
};

const LOADING: AuthState = { user: null, loading: true };

let state: AuthState = LOADING;
const listeners = new Set<() => void>();
let started = false;

/**
 * One app-wide onAuthStateChanged subscription, started on first use and
 * shared by every component that calls useAuth.
 *
 * The snapshot object only changes when something visible changes: `loading`
 * flips to false exactly once, and re-emitting the same user (Firebase can
 * call back more than once while restoring) neither creates a new snapshot
 * nor notifies subscribers, so nothing re-renders.
 */
const start = (): void => {
    if (started) return;
    started = true;
    onAuthStateChanged(auth, (user) => {
        if (!state.loading && state.user === user) return;

        // A different account (or sign-out): cached data belonged to the old one.
        if ((state.user?.uid ?? null) !== (user?.uid ?? null)) clearCache();

        state = { user, loading: false };
        syncLegacyLoggedInUser(user);

        // Start the dashboard's first reads now, in parallel with the
        // dashboard chunk download, instead of after its pages mount. The
        // dynamic import keeps Firestore out of the entry chunk.
        if (user) {
            void import("../connection/prefetch")
                .then((m) => m.prefetchDashboard())
                .catch(() => undefined);
        }

        listeners.forEach((listener) => listener());
    });
};

const subscribe = (listener: () => void): (() => void) => {
    start();
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

const getSnapshot = (): AuthState => state;

/**
 * Current Firebase Auth state. Render a loading state while `loading` is
 * true, so a returning user does not flash the logged-out layout.
 *
 * Also keeps localStorage["loggedInUser"] in sync for code that still reads it.
 */
export function useAuth(): AuthState {
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export default useAuth;
