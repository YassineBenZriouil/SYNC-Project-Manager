import { collection, query, getDocs, getDoc, doc, where } from "firebase/firestore";
import { auth, db } from "../firebase";
import type { Project, Task, UserPath } from "../types";

/**
 * UID of the signed-in Firebase user, or null when nobody is signed in.
 *
 * Waits for Firebase Auth to finish restoring a persisted session first, so it
 * is safe to call right after a page load. The UID is also the ID of the
 * user's `Users/{uid}` document (see register.tsx).
 */
export const getCurrentUserUID = async (): Promise<string | null> => {
    await auth.authStateReady();
    return auth.currentUser?.uid ?? null;
};

/** `/Users/{uid}` path of the signed-in user, or null. */
export const getCurrentUserPath = async (): Promise<UserPath | null> => {
    const uid = await getCurrentUserUID();
    return uid ? `/Users/${uid}` : null;
};

/** Email of the signed-in user, or null. */
export const getCurrentUserEmail = async (): Promise<string | null> => {
    await auth.authStateReady();
    return auth.currentUser?.email ?? null;
};

/**
 * Legacy name kept for existing callers. It used to look the UID up by
 * querying `Users` for the email stored in localStorage; it now reads the UID
 * straight from Firebase Auth, which is both authoritative and does not
 * require read access to other users' documents.
 */
export const fetchingUserUIDByEmail = getCurrentUserUID;

/** Throws when nobody is signed in; returns the user's `/Users/{uid}` path. */
const requireCurrentUserPath = async (): Promise<UserPath> => {
    const userPath = await getCurrentUserPath();
    if (!userPath) {
        throw new Error("No user is currently logged in.");
    }
    return userPath;
};

/** True when the signed-in user created the project. Throws if it does not exist. */
export const UserIsCreator_P = async (projectId: string): Promise<boolean> => {
    const userPath = await requireCurrentUserPath();
    const projectDoc = await getDoc(doc(db, "Projects", projectId));
    if (!projectDoc.exists()) {
        throw new Error("Project not found");
    }
    return (projectDoc.data() as Project).creator === userPath;
};

/** True when the signed-in user created the task. Throws if it does not exist. */
export const UserIsCreator_T = async (taskId: string): Promise<boolean> => {
    const userPath = await requireCurrentUserPath();
    const taskDoc = await getDoc(doc(db, "Tasks", taskId));
    if (!taskDoc.exists()) {
        throw new Error("Task not found");
    }
    return (taskDoc.data() as Task).creator === userPath;
};

/** True when the signed-in user is the creator or a collaborator of the project. */
export const UserIsMember_P = async (projectId: string): Promise<boolean> => {
    const userPath = await getCurrentUserPath();
    if (!userPath) return false;
    const projectDoc = await getDoc(doc(db, "Projects", projectId));
    if (!projectDoc.exists()) return false;
    const project = projectDoc.data() as Project;
    return project.creator === userPath || (project.collabs ?? []).includes(userPath);
};

export const fetchTotalCollabs = async (): Promise<number> => {
    const userPath = await requireCurrentUserPath();
    const projectsQuery = query(
        collection(db, "Projects"),
        where("creator", "==", userPath)
    );
    const projectsSnapshot = await getDocs(projectsQuery);

    let totalCollabs = 0;
    projectsSnapshot.forEach((projectDoc) => {
        const { collabs } = projectDoc.data() as Project;
        if (Array.isArray(collabs)) {
            totalCollabs += collabs.length;
        }
    });
    return totalCollabs;
};

export const fetchTotalProjects = async (): Promise<number> => {
    const userPath = await requireCurrentUserPath();
    const projectsRef = collection(db, "Projects");

    const [creatorSnapshot, collabSnapshot] = await Promise.all([
        getDocs(query(projectsRef, where("creator", "==", userPath))),
        getDocs(query(projectsRef, where("collabs", "array-contains", userPath))),
    ]);

    // A project can match both queries; count it once.
    const uniqueProjectIds = new Set<string>();
    creatorSnapshot.forEach((d) => uniqueProjectIds.add(d.id));
    collabSnapshot.forEach((d) => uniqueProjectIds.add(d.id));
    return uniqueProjectIds.size;
};

export const fetchTotalTasks = async (): Promise<number> => {
    const userPath = await requireCurrentUserPath();
    const creatorSnapshot = await getDocs(
        query(collection(db, "Tasks"), where("creator", "==", userPath))
    );
    return creatorSnapshot.size;
};
