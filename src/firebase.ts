import {
    getFirestore,
    initializeFirestore,
    memoryLocalCache,
    persistentLocalCache,
    persistentMultipleTabManager,
    type Firestore,
} from "firebase/firestore";
import { app, auth } from "./connection/app";

/**
 * Firestore with a persistent IndexedDB cache shared across tabs, so the SDK
 * keeps documents between visits (offline reads, instant listener first
 * emissions, own writes visible locally). Falls back to the in-memory cache
 * where IndexedDB is unavailable (some private modes, old WebViews).
 *
 * The app and Auth are created in `connection/app.ts` so the auth-only entry
 * path does not pull in Firestore. `auth` is re-exported for existing callers.
 */
const createDb = (): Firestore => {
    if (typeof indexedDB !== "undefined") {
        try {
            return initializeFirestore(app, {
                localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
            });
        } catch (error) {
            console.warn("Firestore persistence unavailable, using memory cache:", error);
        }
    }
    try {
        return initializeFirestore(app, { localCache: memoryLocalCache() });
    } catch {
        // initializeFirestore already ran for this app (a failed attempt above).
        return getFirestore(app);
    }
};

export { app, auth };
export const db = createDb();
