import { useState, useEffect, type FormEvent } from "react";
import { auth } from "../connection/app";
import { loadDashboardLayout } from "../layouts/loaders";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { customToast } from "../utility/toast";
import { Spinner } from "../utility/loading";
import Btn from "../utility/btn";
import { getErrorCode, getErrorMessage } from "../utility/errors";
import AuthShell from "./authShell";
import useAuth from "../hooks/useAuth";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    // Already signed in: go to the dashboard home. (App normally shows the
    // dashboard layout before this page can mount; this is a safety net.)
    useEffect(() => {
        if (user) navigate("/", { replace: true });
    }, [user, navigate]);

    // Signing in swaps to the dashboard layout: start downloading it now so
    // that swap doesn't wait on a chunk.
    useEffect(() => {
        void loadDashboardLayout();
    }, []);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return; // Prevent duplicate submissions
        setLoading(true);

        try {
            // useAuth picks up the new session and App switches to the dashboard.
            await signInWithEmailAndPassword(auth, email, password);
            customToast("Logged in", "success");
            navigate("/");
        } catch (error) {
            console.error("User login failed:", getErrorMessage(error));
            const code = getErrorCode(error);
            customToast(
                code === "auth/wrong-password"
                    ? "Incorrect password. Try again."
                    : code === "auth/user-not-found"
                    ? "No account uses this email."
                    : "Couldn't log in. Check your email and password.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title="Log in"
            lead="Welcome back. Your boards are where you left them."
            footer={
                <>
                    New to SYNC?{" "}
                    <Link className="link" to="/register">
                        Create an account
                    </Link>
                </>
            }
        >
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                <div>
                    <label className="label" htmlFor="login-email">
                        Email
                    </label>
                    <input
                        id="login-email"
                        className="field"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>
                <div>
                    <label className="label" htmlFor="login-password">
                        Password
                    </label>
                    <input
                        id="login-password"
                        className="field"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>
                <Btn type="submit" block disabled={loading} className="mt-1">
                    {loading ? <Spinner label="Logging in" /> : "Log in"}
                </Btn>
            </form>
        </AuthShell>
    );
}
