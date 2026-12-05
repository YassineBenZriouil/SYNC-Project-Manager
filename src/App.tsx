import { lazy, Suspense } from "react";
import { ToastContainer, cssTransition } from "react-toastify";
import useAuth from "./hooks/useAuth";
import Loading from "./utility/loading";
import "./style/useTheme"; // initialises the one shared theme store

// Each layout is its own chunk: visitors never download the dashboard, and
// signed-in users never download the landing pages.
const LandingLayout = lazy(() => import("./layouts/landingLayout"));
const DashboardLayout = lazy(() => import("./layouts/dashboardLayout"));

// YBZ: toasts appear instantly and leave with a short fade (no slide).
const instantToast = cssTransition({
    enter: "ybz-toast-in",
    exit: "ybz-toast-out",
    collapseDuration: 150,
});

function PageLoader() {
    return (
        <div className="flex min-h-dvh items-center justify-center bg-bg-page px-6">
            <Loading />
        </div>
    );
}

export default function App() {
    // Firebase Auth is the source of truth. While it restores a persisted
    // session, show the loader so returning users don't flash the landing page.
    const { user, loading } = useAuth();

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
            {loading ? (
                <PageLoader />
            ) : (
                <Suspense fallback={<PageLoader />}>
                    {user ? <DashboardLayout /> : <LandingLayout />}
                </Suspense>
            )}
        </>
    );
}
