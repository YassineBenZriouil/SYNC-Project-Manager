/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** Short product name shown in the brand mark, footer and welcome screen. */
    readonly VITE_PROJECT_NAME_SHORT: string;

    // Firebase web app configuration
    readonly VITE_API_KEY: string;
    readonly VITE_AUTH_DOMAIN: string;
    readonly VITE_PROJECT_ID: string;
    readonly VITE_STORAGE_BUCKET: string;
    readonly VITE_MESSAGING_SENDER_ID: string;
    readonly VITE_APP_ID: string;
    readonly VITE_MEASUREMENT_ID: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
