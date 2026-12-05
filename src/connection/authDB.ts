import { signOut, type User } from "firebase/auth";
import { auth } from "./app";
import { clearCache } from "./cache";

/**
 * localStorage key older components still read to decide whether someone is
 * logged in (App.tsx, profile.tsx, login.tsx). Firebase Auth is the source of
 * truth; this mirror is kept in sync until those readers move to useAuth.
 */
export const LEGACY_USER_KEY = "loggedInUser";

/**
 * Mirrors the Firebase user into the legacy localStorage key and fires a
 * same-tab "storage" event so components listening for it re-render.
 * Does nothing when the stored value is already right.
 */
export const syncLegacyLoggedInUser = (user: User | null): void => {
    const next = user?.email ?? null;
    if (localStorage.getItem(LEGACY_USER_KEY) === next) return;
    if (next) {
        localStorage.setItem(LEGACY_USER_KEY, next);
    } else {
        localStorage.removeItem(LEGACY_USER_KEY);
    }
    window.dispatchEvent(new Event("storage"));
};

/**
 * Signs out of Firebase Auth and clears the legacy localStorage mirror.
 * Logout buttons must call this: removing the localStorage key alone leaves
 * the Firebase session alive, so the user is still authenticated against
 * Firestore and is signed back in on the next page load.
 */
export const signOutUser = async (): Promise<void> => {
    await signOut(auth);
    clearCache();
    syncLegacyLoggedInUser(null);
};
