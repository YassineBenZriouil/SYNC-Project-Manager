import { Link } from "react-router-dom";
import Brand from "../utility/brand";

const year = new Date().getFullYear();

export default function Footer() {
    return (
        <footer className="border-t border-border-default">
            <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-10">
                <div className="flex flex-col gap-2">
                    <Link to="/" aria-label="SYNC home" className="self-start rounded-tab">
                        <Brand size={18} />
                    </Link>
                    <p className="text-caption text-text-muted">
                        Projects and tasks, in sync. © {year}
                    </p>
                </div>

                <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-caption">
                    <Link to="/features" className="text-text-muted hover:text-text-primary">
                        Features
                    </Link>
                    <Link to="/about" className="text-text-muted hover:text-text-primary">
                        About
                    </Link>
                    <Link to="/login" className="text-text-muted hover:text-text-primary">
                        Log in
                    </Link>
                    <span className="text-text-muted">
                        Made by{" "}
                        <a
                            href="https://ybz.vercel.app/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link"
                        >
                            Yassine Ben Zriouil
                        </a>
                    </span>
                </nav>
            </div>
        </footer>
    );
}
