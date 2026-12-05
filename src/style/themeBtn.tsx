import Icon from "../components/icon";
import useTheme, { toggleTheme } from "./useTheme";

type ThemeButtonProps = {
    /** `row`: sidebar footer row with a label. `icon`: 32px icon-only button. */
    variant?: "row" | "icon";
};

/**
 * The theme toggle. It reads the one shared theme store, so every toggle on
 * screen stays in step. The label names the mode you switch to: a sun and
 * "Light mode" in dark, a moon and "Dark mode" in light.
 */
export default function ThemeButton({ variant = "icon" }: ThemeButtonProps) {
    const theme = useTheme();
    const label = theme === "dark" ? "Light mode" : "Dark mode";
    const icon = theme === "dark" ? "sun" : "moon";

    if (variant === "row") {
        return (
            <button type="button" onClick={toggleTheme} className="nav-row" aria-label={label}>
                <Icon name={icon} size={14} />
                <span className="truncate">{label}</span>
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={toggleTheme}
            className="btn btn-plain btn-icon"
            aria-label={label}
            title={label}
        >
            <Icon name={icon} size={16} />
        </button>
    );
}
