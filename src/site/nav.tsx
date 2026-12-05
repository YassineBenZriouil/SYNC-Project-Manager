import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ThemeButton from "../style/themeBtn";
import Brand from "../utility/brand";
import Icon, { type IconName } from "../components/icon";
import { fetchFavoriteProjects } from "../connection/projectDB";
import { prefetchBoard } from "../connection/prefetch";
import { loadBoardPage } from "../layouts/loaders";
import { signOutUser } from "../connection/authDB";
import useAuth from "../hooks/useAuth";
import { customToast } from "../utility/toast";
import { getErrorMessage } from "../utility/errors";
import { useResource } from "./ui/resource";
import { SkeletonBlock, SkeletonText } from "../utility/loading";

/**
 * Dashboard navigation (YBZ): a fixed 200px sidebar on desktop and a bottom
 * tab bar with an Account sheet on phones. Both render the same page
 * registry, so they never disagree.
 */
type Page = { name: string; path: string; icon: IconName; match: (path: string) => boolean };

const pages: Page[] = [
    { name: "Home", path: "/", icon: "home", match: (p) => p === "/" },
    {
        name: "Projects",
        path: "/xprojects",
        icon: "folder",
        match: (p) =>
            p.startsWith("/xprojects") ||
            p.startsWith("/xaddproject") ||
            p.startsWith("/xeditproject") ||
            p.startsWith("/xdeleteproject") ||
            p.startsWith("/xjoinproject"),
    },
    {
        name: "Tasks",
        path: "/tasks",
        icon: "board",
        match: (p) =>
            p.startsWith("/tasks") ||
            p.startsWith("/xtasks") ||
            p.startsWith("/xaddtask") ||
            p.startsWith("/xedittask") ||
            p.startsWith("/xdeletetask") ||
            p.startsWith("/xtaskinside"),
    },
];

function Avatar({ email }: { email: string }) {
    return (
        <span
            aria-hidden="true"
            className="flex size-7 flex-none items-center justify-center rounded-pill border border-border-input text-[0.7rem] font-semibold uppercase text-text-primary"
        >
            {email.charAt(0) || "?"}
        </span>
    );
}

export default function Nav() {
    const location = useLocation();
    const navigate = useNavigate();
    // Favourites refetch in place when a star is toggled (invalidateResources("favourites")).
    const { data: favList } = useResource("favourites", fetchFavoriteProjects);
    const [sheetOpen, setSheetOpen] = useState(false);
    const sheetRef = useRef<HTMLDivElement>(null);
    const accountBtnRef = useRef<HTMLButtonElement>(null);
    const [signingOut, setSigningOut] = useState(false);
    const { user } = useAuth();
    const email = user?.email ?? "";

    // Every logout entry point (sidebar and phone account sheet) ends the
    // Firebase session. useAuth then flips App to the landing layout, so no
    // page reload is needed.
    const handleLogout = async () => {
        if (signingOut) return;
        setSigningOut(true);
        try {
            await signOutUser();
            localStorage.removeItem("cart");
            customToast("Logged out", "success");
            navigate("/");
        } catch (error) {
            console.error("Logout failed:", getErrorMessage(error));
            customToast("Couldn't log out. Try again.", "error");
            setSigningOut(false);
        }
    };

    // Close the sheet on navigation (state adjusted during render, not in an effect).
    const [sheetPath, setSheetPath] = useState(location.pathname);
    if (sheetPath !== location.pathname) {
        setSheetPath(location.pathname);
        setSheetOpen(false);
    }

    // Sheet: Escape closes, focus moves in, page scroll locks; focus returns on close.
    useEffect(() => {
        if (!sheetOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
        window.addEventListener("keydown", onKey);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        sheetRef.current?.focus();
        const trigger = accountBtnRef.current;
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = previousOverflow;
            trigger?.focus();
        };
    }, [sheetOpen]);

    const favourites = (
        <div>
            <p className="px-3 pb-2 text-micro uppercase text-text-ghost">Favourites</p>
            {favList === undefined ? (
                <div className="flex flex-col gap-0.5" aria-hidden="true">
                    {["w-24", "w-20"].map((w) => (
                        <div key={w} className="nav-row">
                            <SkeletonBlock className="size-3.5" />
                            <SkeletonText className={w} />
                        </div>
                    ))}
                </div>
            ) : favList.length === 0 ? (
                <p className="px-3 text-caption text-text-muted">Star a project to pin it here.</p>
            ) : (
                <ul className="flex flex-col gap-0.5">
                    {favList.map((project) => {
                        const path = `/xtasks/${project.id}`;
                        return (
                            <li key={project.id}>
                                <Link
                                    to={path}
                                    onMouseEnter={() => {
                                        void loadBoardPage();
                                        void prefetchBoard(project.id);
                                    }}
                                    className="nav-row"
                                    aria-current={location.pathname === path ? "page" : undefined}
                                    title={project.projectName}
                                >
                                    <Icon name="star" size={14} />
                                    <span className="truncate">{project.projectName || "Untitled project"}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-(--ybz-z-sheet) hidden w-sidebar flex-col border-r border-border-default bg-surface-chrome py-8 md:flex">
                <div className="px-5 pb-8">
                    <Link to="/" aria-label="SYNC home" className="inline-flex rounded-tab">
                        <Brand size={18} />
                    </Link>
                </div>

                <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-3">
                    <nav aria-label="Dashboard">
                        <ul className="flex flex-col gap-0.5">
                            {pages.map((page) => (
                                <li key={page.path}>
                                    <Link
                                        to={page.path}
                                        className="nav-row"
                                        aria-current={page.match(location.pathname) ? "page" : undefined}
                                    >
                                        <Icon name={page.icon} size={14} />
                                        <span className="truncate">{page.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    {favourites}
                </div>

                <div className="mt-auto flex flex-col gap-0.5 border-t border-border-default px-3 pt-4">
                    <div className="flex items-center gap-2.5 px-3 pb-3" title={email}>
                        <Avatar email={email} />
                        <span className="min-w-0 truncate text-caption text-text-muted">{email || "Signed in"}</span>
                    </div>
                    <ThemeButton variant="row" />
                    <button type="button" className="nav-row" onClick={handleLogout} disabled={signingOut}>
                        <Icon name="logout" size={14} />
                        <span>Log out</span>
                    </button>
                </div>
            </aside>

            {/* Phone tab bar */}
            <nav
                aria-label="Dashboard"
                className="fixed inset-x-0 bottom-0 z-(--ybz-z-tab-bar) flex border-t border-border-default bg-surface-chrome pb-[env(safe-area-inset-bottom)] md:hidden"
            >
                {pages.map((page) => {
                    const active = page.match(location.pathname);
                    return (
                        <Link
                            key={page.path}
                            to={page.path}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-tab-bar flex-1 flex-col items-center justify-center gap-[3px] active:bg-state-hover ${
                                active ? "text-text-primary" : "text-text-ghost"
                            }`}
                        >
                            <Icon name={page.icon} size={18} />
                            <span className="max-w-tab-bar-label truncate text-tab-bar">{page.name}</span>
                        </Link>
                    );
                })}
                <button
                    ref={accountBtnRef}
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={sheetOpen}
                    aria-controls="account-sheet"
                    onClick={() => setSheetOpen(true)}
                    className={`flex min-h-tab-bar flex-1 flex-col items-center justify-center gap-[3px] active:bg-state-hover ${
                        sheetOpen ? "text-text-primary" : "text-text-ghost"
                    }`}
                >
                    <Icon name="user" size={18} />
                    <span className="text-tab-bar">Account</span>
                </button>
            </nav>

            {/* Phone account sheet */}
            {sheetOpen && (
                <div className="fixed inset-0 z-(--ybz-z-sheet) md:hidden">
                    <div className="absolute inset-0 bg-scrim" onClick={() => setSheetOpen(false)} aria-hidden="true" />
                    <div
                        id="account-sheet"
                        ref={sheetRef}
                        tabIndex={-1}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Account"
                        className="absolute inset-x-0 bottom-0 flex max-h-[80dvh] flex-col overflow-y-auto rounded-t-card border-t border-border-default bg-surface-chrome px-3 pt-2 outline-none"
                        style={{ paddingBottom: "calc(var(--ybz-size-tab-bar) + env(safe-area-inset-bottom) + 12px)" }}
                    >
                        <span className="mx-auto mb-4 h-[5px] w-9 rounded-pill bg-border-input" aria-hidden="true" />
                        <div className="flex items-center gap-3 px-3 pb-4">
                            <Avatar email={email} />
                            <span className="min-w-0 truncate text-[0.9rem] text-text-secondary">{email || "Signed in"}</span>
                        </div>
                        <div className="divider mb-4" />
                        {favourites}
                        <div className="divider my-4" />
                        <ThemeButton variant="row" />
                        <button type="button" className="nav-row min-h-touch-target" onClick={handleLogout} disabled={signingOut}>
                            <Icon name="logout" size={14} />
                            <span>Log out</span>
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
