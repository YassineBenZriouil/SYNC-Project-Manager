import { useSyncExternalStore } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../firebase";
import { syncLegacyLoggedInUser } from "../connection/authDB";

export type AuthState = {
    /** The signed-in Firebase user, or null. */
    user: User | null;
    /** True until Firebase has restored (or ruled out) a persisted session. */
    loading: boolean;
};

let state: AuthState = { user: null, loading: true };
const listeners = new Set<() => void>();
let started = false;

/**
 * One app-wide onAuthStateChanged subscription, started on first use and
 * shared by every component that calls useAuth.
 */
const start = (): void => {
    if (started) return;
    started = true;
    onAuthStateChanged(auth, (user) => {
        state = { user, loading: false };
        syncLegacyLoggedInUser(user);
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
