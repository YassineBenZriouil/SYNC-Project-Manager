import { useMemo } from "react";
import Threads from "./reactbits/Threads";
import useTheme, { readToken } from "../style/useTheme";

/**
 * Landing hero background: React Bits Threads in one theme grey.
 * Motion-rule exception, documented in ./reactbits/Threads.tsx.
 */
export default function HeroThreads() {
    const theme = useTheme();
    // Re-read the token whenever the theme flips, so the lines follow it.
    const color = useMemo(() => {
        void theme;
        return readToken("--c-text-2") || "#c7c7c7";
    }, [theme]);
    const reduce = useMemo(
        () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
        []
    );

    return (
        <Threads
            aria-hidden="true"
            color={color}
            amplitude={1.35}
            distance={0.3}
            lineCount={56}
            thickness={0.55}
            softness={1.1}
            speed={0.35}
            waves={0.9}
            angle={-8}
            taper={0.9}
            brightness={1.2}
            fade={0.35}
            enableMouseInteraction={!reduce}
        />
    );
}
