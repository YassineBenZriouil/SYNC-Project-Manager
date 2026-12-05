import { useState, useEffect } from "react";
import { ToastContainer, cssTransition } from "react-toastify";
import LandingLayout from "./layouts/landingLayout";
import DashboardLayout from "./layouts/dashboardLayout";
import "./style/useTheme"; // initialises the one shared theme store

// YBZ: toasts appear instantly and leave with a short fade (no slide).
const instantToast = cssTransition({
    enter: "ybz-toast-in",
    exit: "ybz-toast-out",
    collapseDuration: 150,
});

export default function App() {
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
        <>
            <ToastContainer
                position="bottom-center"
                transition={instantToast}
                hideProgressBar
                autoClose={3500}
                newestOnTop
                closeOnClick
                pauseOnFocusLoss={false}
            />
            {loggedIn ? <DashboardLayout /> : <LandingLayout />}
        </>
    );
}
