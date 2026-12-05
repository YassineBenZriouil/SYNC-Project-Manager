import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import ThemeButton from "../style/themeBtn";
import Brand from "../utility/brand";
import { BtnLink } from "../utility/btn";
import Icon from "../components/icon";

const links = [
    { to: "/features", label: "Features" },
    { to: "/about", label: "About" },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-[0.85rem] font-medium tracking-ui transition-colors duration-(--ybz-motion-duration-hover) ${
        isActive ? "text-text-primary" : "text-text-muted hover:text-text-primary"
    }`;

export default function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();

    // Close the phone menu on navigation, and with Escape.
    useEffect(() => setMenuOpen(false), [location.pathname]);
    useEffect(() => {
        if (!menuOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [menuOpen]);

    return (
        <header className="sticky top-0 z-(--ybz-z-sheet) border-b border-border-default bg-bg-page">
            <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center gap-8 px-5 md:px-10">
                <Link to="/" aria-label="SYNC home" className="rounded-tab">
                    <Brand />
                </Link>

                <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
                    {links.map((link) => (
                        <NavLink key={link.to} to={link.to} className={linkClass}>
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="ml-auto hidden items-center gap-2 md:flex">
                    <ThemeButton />
                    <BtnLink to="/login" variant="plain">
                        Log in
                    </BtnLink>
                    <BtnLink to="/register" className="!py-[0.5rem]">
                        Get started
                    </BtnLink>
                </div>

                <div className="ml-auto flex items-center gap-1 md:hidden">
                    <ThemeButton />
                    <button
                        type="button"
                        className="btn btn-plain btn-icon"
                        aria-expanded={menuOpen}
                        aria-controls="landing-menu"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        <Icon name={menuOpen ? "close" : "menu"} size={18} />
                    </button>
                </div>
            </div>

            {menuOpen && (
                <div
                    id="landing-menu"
                    className="border-t border-border-default bg-surface-chrome px-5 pb-6 pt-3 md:hidden"
                >
                    <nav aria-label="Main" className="flex flex-col">
                        {[{ to: "/", label: "Home" }, ...links].map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end
                                className={({ isActive }) =>
                                    `flex min-h-touch-target items-center border-b border-border-subtle text-[0.95rem] ${
                                        isActive ? "font-medium text-text-primary" : "text-text-secondary"
                                    }`
                                }
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="mt-5 grid grid-cols-2 gap-2">
                        <BtnLink to="/login" variant="ghost" pair>
                            Log in
                        </BtnLink>
                        <BtnLink to="/register">Get started</BtnLink>
                    </div>
                </div>
            )}
        </header>
    );
}
