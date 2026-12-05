import { FirebaseError } from "firebase/app";

/** Message of a caught value, which TypeScript types as `unknown`. */
export const getErrorMessage = (error: unknown): string =>
    error instanceof Error ? error.message : String(error);

/** Firebase error code (e.g. "auth/wrong-password") of a caught value, if it has one. */
export const getErrorCode = (error: unknown): string | undefined =>
    error instanceof FirebaseError ? error.code : undefined;
