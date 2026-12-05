import { useState, useEffect, type FormEvent } from "react";
import { auth } from "../firebase";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { customToast } from "../utility/toast";
import { Spinner } from "../utility/loading";
import Btn from "../utility/btn";
import { getErrorCode, getErrorMessage } from "../utility/errors";
import AuthShell from "./authShell";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (localStorage.getItem("loggedInUser")) {
            navigate("/logout"); // Redirect to logout if already signed in
        }
    }, [navigate]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return; // Prevent duplicate submissions
        setLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            localStorage.setItem("loggedInUser", email);
            window.dispatchEvent(new Event("storage")); // Notify App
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
