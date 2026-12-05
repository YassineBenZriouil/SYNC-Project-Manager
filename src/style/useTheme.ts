import { useState, useEffect, type Dispatch, type SetStateAction } from "react";

export type Theme = "light" | "dark";

export default function useTheme(): [Theme, Dispatch<SetStateAction<Theme>>] {
    const [theme, setTheme] = useState<Theme>(
        (localStorage.getItem("theme") as Theme | null) || "light"
    );

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    return [theme, setTheme];
}
