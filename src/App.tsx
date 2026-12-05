import { useState, useEffect } from "react";
import { ToastContainer } from "react-toastify";
import "./style/index.css";
import useTheme from "./style/useTheme";
import LandingLayout from "./layouts/landingLayout";
import DashboardLayout from "./layouts/dashboardLayout";

export default function App() {
    // Applies the stored theme to <html data-theme> on load. Each ThemeButton
    // manages its own copy of the theme state through the same hook.
    useTheme();
    const [loggedIn, setLoggedIn] = useState(
        !!localStorage.getItem("loggedInUser")
    );

    useEffect(() => {
        const handleStorageChange = () => {
            setLoggedIn(!!localStorage.getItem("loggedInUser"));
        };

        window.addEventListener("storage", handleStorageChange);
        return () => window.removeEventListener("storage", handleStorageChange);
    }, []);

    return (
        <div className="h-screen overflow-y-scroll custom-scrollbar">
            <ToastContainer />
            {loggedIn ? (
                <DashboardLayout />
            ) : (
                <LandingLayout />
            )}
        </div>
    );
}
