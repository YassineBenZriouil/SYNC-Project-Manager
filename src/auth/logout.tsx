import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { getDoc, doc } from "firebase/firestore";
import { customToast } from "../utility/toast";
import Btn from "../utility/btn";
import type { User } from "../types";
import AuthShell from "./authShell";

export default function Logout() {
    const [userDetails, setUserDetails] = useState<Partial<User>>({});
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (user) => {
            if (user) {
                try {
                    const docSnap = await getDoc(doc(db, "Users", user.uid));
                    if (docSnap.exists()) {
                        setUserDetails(docSnap.data() as User);
                    } else {
                        console.warn("No user document found.");
                    }
                } catch (error) {
                    console.error("Error fetching user details:", error);
                }
            }
        });

        return () => unsubscribe(); // Cleanup listener
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("loggedInUser");
        localStorage.removeItem("cart");
        customToast("Logged out", "success");
        navigate("/register");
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
            <Btn variant="ghost" pair block icon="logout" className="mt-6" onClick={handleLogout}>
                Log out
            </Btn>
        </AuthShell>
    );
}
