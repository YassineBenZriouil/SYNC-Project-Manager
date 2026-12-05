import { useMemo } from "react";
import ShapeGrid from "./reactbits/ShapeGrid";
import useTheme, { readToken } from "../style/useTheme";

/**
 * Dashboard Home banner texture: React Bits ShapeGrid as a quiet square grid.
 * Motion-rule exception, documented in ./reactbits/ShapeGrid.tsx.
 */
export default function HomeGrid() {
    const theme = useTheme();
    const colors = useMemo(() => {
        return {
            line: readToken(theme === "light" ? "--c-border-sub" : "--c-border-in") || "#2a2a2a",
            fill: readToken("--c-text-1") || "#ffffff",
        };
    }, [theme]);

    return (
        <ShapeGrid
            shape="square"
            cellSize={44}
            lineWidth={1}
            direction="diagonal"
            speed={0.2}
            lineColor={colors.line}
            hoverColor={colors.fill}
            hoverFillColor={colors.fill}
            fillOpacity={0.06}
            radius={1}
            trail={0.5}
            glow={0}
            twinkle={0}
            fade={0}
            clickCascade={false}
            intro={false}
        />
    );
}
