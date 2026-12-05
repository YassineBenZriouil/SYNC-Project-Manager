import { lazy, Suspense, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ToastContainer, cssTransition } from "react-toastify";
import useAuth from "./hooks/useAuth";
import { DashboardBoot } from "./site/ui/skeletons";
import { SkeletonText } from "./utility/loading";
import {
    loadDashboardLayout,
    loadLandingLayout,
    readShellHint,
    writeShellHint,
} from "./layouts/loaders";
import "./style/useTheme"; // initialises the one shared theme store

// Each layout is its own chunk: visitors never download the dashboard, and
// signed-in users never download the landing pages.
const LandingLayout = lazy(loadLandingLayout);
const DashboardLayout = lazy(loadDashboardLayout);

// Start downloading the layout this device used last, in parallel with
// Firebase restoring the session (instead of after it).
const shellHint = readShellHint();
void (shellHint === "dashboard" ? loadDashboardLayout() : loadLandingLayout());

// YBZ: toasts appear instantly and leave with a short fade (no slide).
const instantToast = cssTransition({
    enter: "ybz-toast-in",
    exit: "ybz-toast-out",
    collapseDuration: 150,
});

/** The landing header's box with an empty page under it. */
function LandingBoot() {
    return (
        <div data-boot="landing" className="flex min-h-dvh flex-col bg-bg-page" role="status" aria-busy="true">
            <span className="sr-only">Loading…</span>
            <div className="sticky top-0 border-b border-border-default bg-bg-page">
                <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center gap-8 px-5 md:px-10">
                    <span className="text-[0.95rem]">
                        <SkeletonText className="w-20" />
                    </span>
                </div>
            </div>
        </div>
    );
}

export default function App() {
    // Firebase Auth is the source of truth. While it restores a persisted
    // session, show the shell skeleton so returning users don't flash the
    // landing page. The same skeleton is the Suspense fallback while the
    // layout chunk loads, so both waits read as one: skeleton, then content.
    const { user, loading } = useAuth();
    const { pathname } = useLocation();

    const shell = loading ? shellHint : user ? "dashboard" : "landing";
    if (!loading && user) void loadDashboardLayout();

    useEffect(() => {
        if (!loading) writeShellHint(user ? "dashboard" : "landing");
    }, [loading, user]);

    const boot = shell === "dashboard" ? <DashboardBoot pathname={pathname} /> : <LandingBoot />;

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
            {loading ? boot : <Suspense fallback={boot}>{user ? <DashboardLayout /> : <LandingLayout />}</Suspense>}
        </>
    );
}
