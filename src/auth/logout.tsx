import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { getDoc, doc } from "firebase/firestore";
import useAuth from "../hooks/useAuth";
import { signOutUser } from "../connection/authDB";
import { customToast } from "../utility/toast";
import { getErrorMessage } from "../utility/errors";
import { Spinner } from "../utility/loading";
import Btn from "../utility/btn";
import type { User } from "../types";
import AuthShell from "./authShell";

export default function Logout() {
    const [userDetails, setUserDetails] = useState<Partial<User>>({});
    const [signingOut, setSigningOut] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();
    const uid = user?.uid;

    useEffect(() => {
        if (!uid) return;
        let cancelled = false;
        getDoc(doc(db, "Users", uid))
            .then((docSnap) => {
                if (cancelled) return;
                if (docSnap.exists()) {
                    setUserDetails(docSnap.data() as User);
                } else {
                    console.warn("No user document found.");
                }
            })
            .catch((error: unknown) => {
                console.error("Error fetching user details:", getErrorMessage(error));
            });
        return () => {
            cancelled = true;
        };
    }, [uid]);

    const handleLogout = async () => {
        if (signingOut) return;
        setSigningOut(true);
        try {
            // Ends the Firebase session (and clears the legacy localStorage mirror).
            await signOutUser();
            localStorage.removeItem("cart");
            customToast("Logged out", "success");
            navigate("/register");
        } catch (error) {
            console.error("Logout failed:", getErrorMessage(error));
            customToast("Couldn't log out. Try again.", "error");
            setSigningOut(false);
        }
    };

    return (
        <AuthShell title="Your account" lead="You are logged in to SYNC." footer="See you soon.">
            <dl className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-body text-text-muted">Name</dt>
                    <dd className="truncate text-value text-text-secondary">{userDetails.userName || "Not set"}</dd>
                </div>
                <div className="divider" />
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-body text-text-muted">Email</dt>
                    <dd className="truncate text-value text-text-secondary">{userDetails.email || "Not set"}</dd>
                </div>
            </dl>
            <Btn variant="ghost" pair block icon="logout" className="mt-6" onClick={handleLogout} disabled={signingOut}>
                {signingOut ? <Spinner label="Logging out" /> : "Log out"}
            </Btn>
        </AuthShell>
    );
}
