import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import eslintReact from "@eslint-react/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default defineConfig(
    { ignores: ["dist"] },
    {
        files: ["**/*.{ts,tsx}"],
        extends: [
            js.configs.recommended,
            tseslint.configs.recommended,
            eslintReact.configs["recommended-typescript"],
            reactRefresh.configs.vite,
        ],
        languageOptions: {
            ecmaVersion: 2022,
            globals: globals.browser,
        },
        plugins: reactHooks.configs.flat.recommended.plugins,
        rules: {
            // The two classic hook rules. eslint-plugin-react-hooks v7's
            // "recommended" also enables the React Compiler rules (refs,
            // set-state-in-effect, purity, ...); adopt those deliberately.
            "react-hooks/rules-of-hooks": "error",
            "react-hooks/exhaustive-deps": "warn",
        },
    },
    {
        files: ["vite.config.ts", "eslint.config.ts"],
        languageOptions: { globals: globals.node },
    }
);
