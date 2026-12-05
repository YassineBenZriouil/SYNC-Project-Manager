import { useState, useEffect, type FormEvent } from "react";
import { auth } from "../connection/app";
import { createUserProfile } from "../connection/profileDB";
import { loadDashboardLayout } from "../layouts/loaders";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { customToast } from "../utility/toast";
import { Spinner } from "../utility/loading";
import Btn from "../utility/btn";
import { getErrorCode, getErrorMessage } from "../utility/errors";
import AuthShell from "./authShell";
import useAuth from "../hooks/useAuth";

export default function Register() {
    const [userName, setUserName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    // Already signed in: go to the dashboard home. Skipped while the form is
    // submitting, because Firebase signs the new account in before its
    // Users document is written.
    useEffect(() => {
        if (user && !loading) navigate("/", { replace: true });
    }, [user, loading, navigate]);

    // Signing in swaps to the dashboard layout: start downloading it now so
    // that swap doesn't wait on a chunk.
    useEffect(() => {
        void loadDashboardLayout();
    }, []);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return; // Prevent duplicate clicks
        setLoading(true);

        try {
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );
            const user = userCredential.user;

            await createUserProfile(user.uid, { userName, email });

            // Firebase signs the new account in, so useAuth moves App to the
            // dashboard; send it to the home route.
            customToast("Account created. Welcome to SYNC.", "success");
            navigate("/");
        } catch (error) {
            console.error("User registration failed:", getErrorMessage(error));
            customToast(
                getErrorCode(error) === "auth/email-already-in-use"
                    ? "That email already has an account. Log in instead."
                    : "Couldn't create the account. Try again.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title="Create your account"
            lead="One account for every project you create or join."
            footer={
                <>
                    Already have an account?{" "}
                    <Link className="link" to="/login">
                        Log in
                    </Link>
                </>
            }
        >
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                <div>
                    <label className="label" htmlFor="register-name">
                        Name
                    </label>
                    <input
                        id="register-name"
                        className="field"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Sara Haddad"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>
                <div>
                    <label className="label" htmlFor="register-email">
                        Email
                    </label>
                    <input
                        id="register-email"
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
                    <label className="label" htmlFor="register-password">
                        Password
                    </label>
                    <input
                        id="register-password"
                        className="field"
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                        aria-describedby="register-password-help"
                    />
                    <p id="register-password-help" className="help">
                        At least 6 characters.
                    </p>
                </div>
                <Btn type="submit" block disabled={loading} className="mt-1">
                    {loading ? <Spinner label="Creating account" /> : "Create account"}
                </Btn>
            </form>
        </AuthShell>
    );
}
