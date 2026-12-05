/**
 * Tiny in-memory request cache for the data layer.
 *
 * - `cached(key, ttl, fn)` returns the stored value while it is fresh,
 *   otherwise runs `fn` once and shares the in-flight promise with every
 *   concurrent caller (so three components asking for the same thing on
 *   mount cost one Firestore read).
 * - Writes call `invalidate(...)` so the next read goes back to Firestore;
 *   a fetch that was already in flight when its key was invalidated does not
 *   repopulate the cache with its (possibly stale) result.
 * - `prime(key, value)` seeds an entry from data fetched elsewhere (e.g. each
 *   project of a list query seeds `project:{id}`).
 * - `peek(key)` reads a stored value synchronously, for initial render state.
 *
 * No Firestore import: `useAuth` imports `clearCache` from here without
 * pulling the SDK into the entry chunk.
 */

type Entry = {
    promise: Promise<unknown>;
    /** Set once the promise resolves. */
    value?: unknown;
    settled: boolean;
    /** Epoch ms after which the value is refetched. */
    expires: number;
};

const store = new Map<string, Entry>();

/** Default freshness window. Own writes invalidate immediately; this bounds staleness from other users' writes. */
export const DEFAULT_TTL = 30_000;

export function cached<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T> {
    const now = Date.now();
    const existing = store.get(key);
    if (existing && (!existing.settled || existing.expires > now)) {
        return existing.promise as Promise<T>;
    }

    const entry: Entry = { promise: Promise.resolve(), settled: false, expires: 0 };
    const promise = fn().then(
        (value) => {
            if (store.get(key) === entry) {
                entry.value = value;
                entry.settled = true;
                entry.expires = Date.now() + ttl;
            }
            return value;
        },
        (error: unknown) => {
            if (store.get(key) === entry) store.delete(key);
            throw error;
        }
    );
    entry.promise = promise;
    store.set(key, entry);
    return promise;
}

/** Stores an already-known value (fresh for `ttl`). */
export function prime<T>(key: string, value: T, ttl: number = DEFAULT_TTL): void {
    store.set(key, {
        promise: Promise.resolve(value),
        value,
        settled: true,
        expires: Date.now() + ttl,
    });
}

/** Synchronous read of a stored value (fresh or not), or undefined. */
export function peek<T>(key: string): T | undefined {
    const entry = store.get(key);
    return entry?.settled ? (entry.value as T) : undefined;
}

/**
 * Drops entries. Each argument is an exact key, or a prefix when it ends
 * with ":" or "*" (e.g. "tasks:" drops every project's task list).
 */
export function invalidate(...keys: string[]): void {
    for (const pattern of keys) {
        if (pattern.endsWith("*") || pattern.endsWith(":")) {
            const prefix = pattern.endsWith("*") ? pattern.slice(0, -1) : pattern;
            for (const key of [...store.keys()]) {
                if (key.startsWith(prefix)) store.delete(key);
            }
        } else {
            store.delete(pattern);
        }
    }
}

/** Drops everything (sign-in, sign-out, account switch). */
export function clearCache(): void {
    store.clear();
}
