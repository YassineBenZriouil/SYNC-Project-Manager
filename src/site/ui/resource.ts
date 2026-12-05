import { useCallback, useEffect, useRef, useState } from "react";
import useAuth from "../../hooks/useAuth";

/**
 * UI-level stale-while-revalidate for dashboard data.
 *
 * `useResource(key, fetcher)` keeps the last data each screen showed, keyed
 * per signed-in user. A screen that mounts again (back navigation, a nav
 * click) renders that data straight away and refetches quietly; it shows its
 * skeleton only when it has never had data. So a route goes skeleton →
 * content once, and never content → loader → content.
 *
 * Writes call `invalidateResources(...)`: matching entries are dropped (the
 * next mount shows its skeleton rather than data the user just changed), and
 * any mounted screen using them refetches in place, keeping what it shows
 * until the new data arrives.
 *
 * This only remembers what the UI rendered; request caching lives in the
 * connection layer.
 */

const store = new Map<string, unknown>();
const listeners = new Set<(keys: string[]) => void>();

const keyOf = (fullKey: string) => fullKey.slice(fullKey.indexOf("|") + 1);
const matches = (keys: string[], key: string) => keys.some((k) => (k.endsWith(":") ? key.startsWith(k) : key === k));

/**
 * Drops entries and refetches any screen showing them. Each argument is an
 * exact key, or a prefix when it ends with ":" (e.g. "tasks:" drops every
 * board's task list).
 */
export function invalidateResources(...keys: string[]): void {
    for (const fullKey of [...store.keys()]) if (matches(keys, keyOf(fullKey))) store.delete(fullKey);
    listeners.forEach((listener) => listener(keys));
}

type ResourceState<T> = { key: string | null; data: T | undefined; error: unknown };

export type Resource<T> = {
    /** The data, or undefined until it first arrives. */
    data: T | undefined;
    /** Set when the first load failed (data stays undefined). */
    error: unknown;
    /** Replace the data locally (optimistic updates); also updates the store. */
    mutate: (update: (previous: T | undefined) => T) => void;
};

/**
 * @param key   what the data is (e.g. "tasks:{projectId}"); null skips loading.
 * @param fetcher the connection call that loads it.
 * @param peek  optional synchronous read of the connection-layer cache, used
 *              when this screen has not shown the data before (e.g. a board
 *              prefetched on hover renders with no skeleton at all).
 */
export function useResource<T>(
    key: string | null,
    fetcher: () => Promise<T>,
    peek?: () => T | undefined
): Resource<T> {
    const { user } = useAuth();
    const fullKey = key && user ? `${user.uid}|${key}` : null;

    const initial = (k: string | null): T | undefined =>
        k ? ((store.get(k) as T | undefined) ?? peek?.()) : undefined;

    const [state, setState] = useState<ResourceState<T>>(() => ({ key: fullKey, data: initial(fullKey), error: undefined }));
    const [version, setVersion] = useState(0);

    // A new key (another board, another task): switch to what is stored for
    // it during render, so the previous key's data never shows under it.
    let current = state;
    if (state.key !== fullKey) {
        current = { key: fullKey, data: initial(fullKey), error: undefined };
        setState(current);
    }

    const fetcherRef = useRef(fetcher);
    useEffect(() => {
        fetcherRef.current = fetcher;
    });

    useEffect(() => {
        if (!fullKey) return;
        let cancelled = false;
        fetcherRef.current().then(
            (data) => {
                if (cancelled) return;
                store.set(fullKey, data);
                setState({ key: fullKey, data, error: undefined });
            },
            (error: unknown) => {
                if (cancelled) return;
                console.error(`Error loading ${keyOf(fullKey)}:`, error);
                setState((previous) => (previous.key === fullKey ? { ...previous, error } : previous));
            }
        );
        return () => {
            cancelled = true;
        };
    }, [fullKey, version]);

    useEffect(() => {
        if (!fullKey) return;
        const own = keyOf(fullKey);
        const listener = (keys: string[]) => {
            if (matches(keys, own)) setVersion((v) => v + 1);
        };
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    }, [fullKey]);

    const mutate = useCallback((update: (previous: T | undefined) => T) => {
        setState((previous) => {
            const data = update(previous.data);
            if (previous.key) store.set(previous.key, data);
            return { ...previous, data };
        });
    }, []);

    return { data: current.data, error: current.error, mutate };
}
