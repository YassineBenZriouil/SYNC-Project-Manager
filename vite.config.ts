import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Vendor chunk groups, matched against the module's path inside node_modules.
 * Splitting the big, rarely-changing libraries out of the app chunk keeps
 * every chunk under Vite's 500 kB warning and lets browsers cache them across
 * deploys. Order matters: the first match wins. Packages ending in "/" match
 * as a prefix (e.g. every @firebase/* package).
 */
const VENDOR_CHUNKS: [chunk: string, packages: string[]][] = [
    ["firebase-auth", ["@firebase/auth", "firebase/auth"]],
    ["firebase-firestore", ["@firebase/firestore", "firebase/firestore", "@firebase/webchannel-wrapper"]],
    // App, component, util, logger: shared by auth and firestore.
    ["firebase-core", ["@firebase/", "firebase/", "idb"]],
    // Drag and drop is only used by the task board.
    [
        "dnd",
        ["@hello-pangea/dnd", "react-redux", "redux", "css-box-model", "raf-schd", "use-memo-one", "tiny-invariant"],
    ],
    ["motion", ["framer-motion", "motion-dom", "motion-utils"]],
];

/**
 * Everything else from node_modules (React, the router, toastify, small
 * shared helpers) and Rollup's virtual helper modules ("\0..." ids, e.g. the
 * CommonJS interop helpers) go to one "vendor" chunk. Keeping the shared
 * helpers there, rather than letting Rollup drop them into whichever chunk
 * first needs them, keeps the chunk graph acyclic: the groups above only
 * ever import from "vendor", never the other way round.
 */
const vendorChunk = (id: string): string | undefined => {
    if (id.startsWith("\0")) return "vendor";
    const marker = "/node_modules/";
    const at = id.lastIndexOf(marker);
    if (at === -1) return undefined;
    const path = id.slice(at + marker.length);
    for (const [chunk, packages] of VENDOR_CHUNKS) {
        const matches = packages.some((pkg) =>
            pkg.endsWith("/") ? path.startsWith(pkg) : path === pkg || path.startsWith(`${pkg}/`)
        );
        if (matches) return chunk;
    }
    return "vendor";
};

export default defineConfig({
    plugins: [react(), tailwindcss()],
    build: {
        rollupOptions: {
            output: {
                manualChunks: vendorChunk,
            },
        },
    },
});
