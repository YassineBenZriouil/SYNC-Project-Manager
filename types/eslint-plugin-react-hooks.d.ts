// eslint-plugin-react-hooks v5 ships no type declarations.
declare module "eslint-plugin-react-hooks" {
    import type { ESLint, Linter } from "eslint";

    const plugin: ESLint.Plugin & {
        configs: { recommended: { rules: Linter.RulesRecord } };
    };
    export default plugin;
}
