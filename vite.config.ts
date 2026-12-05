import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Vendor chunk groups, matched against the module's path inside node_modules.
 * Splitting the big, rarely-changing libraries out of the app chunk keeps
 * every chunk under Vite's 500 kB warning and lets browsers cache them across
 * deploys. Packages ending in "/" match as a prefix.
 *
 * Vite 8 bundles with Rolldown, whose groups also capture every dependency
 * of a captured module (`includeDependenciesRecursively`, on by default; it
 * keeps the chunk graph acyclic). With the old first-match `manualChunks`
 * function that made the `dnd` group swallow React and `firebase-auth`
 * swallow the shared Firebase core, so the entry chunk statically imported
 * the board's drag-and-drop chunk. Priorities fix that: groups with a higher
 * priority claim their modules first, so shared code (Firebase core, React
 * and friends) is taken before the leaf groups that depend on it.
 */
const GROUPS: { name: string; priority: number; packages: string[] }[] = [
    // App, component, util, logger: shared by auth and firestore.
    {
        name: "firebase-core",
        priority: 50,
        packages: ["@firebase/app/", "@firebase/component/", "@firebase/util/", "@firebase/logger/", "firebase/app/", "idb/"],
    },
    { name: "firebase-auth", priority: 30, packages: ["@firebase/auth/", "firebase/auth/"] },
    {
        name: "firebase-firestore",
        priority: 30,
        packages: ["@firebase/firestore/", "firebase/firestore/", "@firebase/webchannel-wrapper/"],
    },
    // Firestore's regex engine. Left unlisted it lands in "vendor" (the entry
    // path); its own chunk keeps firebase-firestore (with the persistent
    // cache) under the 500 kB warning. Loaded alongside Firestore.
    { name: "firestore-re2js", priority: 35, packages: ["re2js/"] },
    // Drag and drop is only used by the task board.
    {
        name: "dnd",
        priority: 20,
        packages: [
            "@hello-pangea/dnd/",
            "react-redux/",
            "redux/",
            "css-box-model/",
            "raf-schd/",
            "use-memo-one/",
            "tiny-invariant/",
        ],
    },
];

const MARKER = "/node_modules/";

/** Path inside node_modules ("react/index.js"), or null for app code. */
const packagePath = (id: string): string | null => {
    const at = id.lastIndexOf(MARKER);
    return at === -1 ? null : id.slice(at + MARKER.length);
};

const inGroup = (path: string, packages: string[]): boolean => packages.some((pkg) => path.startsWith(pkg));

const allGroupPackages = GROUPS.flatMap((group) => group.packages);

export default defineConfig({
    plugins: [react(), tailwindcss()],
    build: {
        rolldownOptions: {
            output: {
                codeSplitting: {
                    groups: [
                        ...GROUPS.map(({ name, priority, packages }) => ({
                            name,
                            priority,
                            test: (id: string) => {
                                const path = packagePath(id);
                                return path !== null && inGroup(path, packages);
                            },
                        })),
                        // Everything else from node_modules (React, the router,
                        // toastify, small helpers) plus Rolldown's virtual helper
                        // modules ("\0..." ids). Claimed right after Firebase core,
                        // before the leaf groups, so none of them pulls React in.
                        {
                            name: "vendor",
                            priority: 40,
                            test: (id: string) => {
                                if (id.startsWith("\0")) return true;
                                const path = packagePath(id);
                                return path !== null && !inGroup(path, allGroupPackages);
                            },
                        },
                    ],
                },
            },
        },
    },
});
