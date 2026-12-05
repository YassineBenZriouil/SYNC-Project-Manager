import type { User } from "../types";

/**
 * Profile helpers for the landing-side auth pages (register, account/logout).
 *
 * They load the Firestore data layer on demand (dynamic import), so the
 * landing layout chunk does not have to include the Firestore SDK just to
 * write or read one document after a form submit.
 */

/** Creates `Users/{uid}` for a newly registered user. */
export const createUserProfile = async (
    uid: string,
    data: Pick<User, "userName" | "email">
): Promise<void> => {
    const { createUserDoc } = await import("./userDB");
    await createUserDoc(uid, data);
};

/** `Users/{uid}`, or null when the document does not exist. Cached. */
export const fetchUserProfile = async (uid: string): Promise<User | null> => {
    const { fetchUserDoc } = await import("./userDB");
    return fetchUserDoc(uid);
};
