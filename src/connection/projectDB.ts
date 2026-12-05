import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    updateDoc,
    arrayUnion,
    arrayRemove,
    query,
    where,
    getDocs,
    runTransaction,
} from "firebase/firestore";

import { db } from "../firebase";
import {
    fetchUserDoc,
    getCurrentUserPath,
    getCurrentUserUID,
    getProject,
    getUserProjects,
    projectKey,
    projectsKey,
    taskCountKey,
    tasksKey,
    userKey,
    UserIsCreator_P,
} from "./userDB";
import { invalidate } from "./cache";
import { getErrorMessage } from "../utility/errors";
import type {
    MutationResult,
    NewProject,
    NotAllowed,
    Project,
    ProjectPath,
    ProjectUpdate,
    ProjectWithId,
    User,
    UserPath,
} from "../types";

const uidOf = (userPath: UserPath): string => userPath.slice("/Users/".length);

/**
 * Projects the signed-in user created or joined, deduplicated. Cached and
 * shared with the dashboard counts, favourites and search (see userDB.ts).
 */
export const fetchCurrentUserprojects = async (): Promise<ProjectWithId[]> => {
    const userPath = await getCurrentUserPath();
    if (!userPath) {
        return [];
    }
    // A copy, so a caller sorting or splicing its list cannot touch the cache.
    return (await getUserProjects(userPath)).slice();
};

export const addprojecthandler = async (project: NewProject): Promise<void> => {
    const userPath = await getCurrentUserPath();
    if (!userPath) {
        throw new Error("No user is currently logged in.");
    }
    if (project.creator !== userPath) {
        throw new Error("A project can only be created for the signed-in user.");
    }
    try {
        await addDoc(collection(db, "Projects"), project);
    } finally {
        invalidate(projectsKey(uidOf(userPath)));
    }
};

/**
 * Case-insensitive search over the signed-in user's own projects.
 *
 * Previously this downloaded every project in the database (including other
 * users' private projects) and filtered client-side.
 */
export const searchprojectByQuery = async (
    searchQuery: string
): Promise<ProjectWithId[]> => {
    const needle = searchQuery.trim().toLowerCase();
    const projects = await fetchCurrentUserprojects();
    if (!needle) return projects;
    return projects.filter(
        (project) =>
            (project.projectName ?? "").toLowerCase().includes(needle) ||
            (project.description ?? "").toLowerCase().includes(needle)
    );
};

/** Cached; free right after the project list or another page loaded it. */
export const fetchprojectById = async (projectId: string): Promise<Project | null> =>
    getProject(projectId);

/** Drops the signed-in user's project list (and the counts derived from it). */
const invalidateProjectLists = async (): Promise<void> => {
    const uid = await getCurrentUserUID();
    if (uid) invalidate(projectsKey(uid), taskCountKey(uid));
};

export const deleteprojectHandler = async (
    projectId: string
): Promise<MutationResult | NotAllowed> => {
    try {
        const allowed = await UserIsCreator_P(projectId);
        if (!allowed) {
            return "NA";
        }

        // Delete the tasks first: the security rules authorise task deletion
        // by looking the project up, which fails once the project is gone.
        // Stopping here on failure also avoids orphaned tasks.
        const tasksResult = await deleteAllTasks(projectId);
        if (!tasksResult.success) {
            return tasksResult;
        }

        await deleteDoc(doc(db, "Projects", projectId));
        await invalidateProjectLists();
        invalidate(projectKey(projectId));

        return { success: true, message: "Project deleted successfully" };
    } catch (error) {
        console.error("Error deleting project:", error);
        return { success: false, message: getErrorMessage(error) };
    }
};

/**
 * Deletes every task of a project. Each delete is its own request (rather
 * than one write batch) because the security rules look the project up for
 * every task, and batched writes share a small budget of such lookups.
 */
export const deleteAllTasks = async (projectId: string): Promise<MutationResult> => {
    const projectPath: ProjectPath = `Projects/${projectId}`;
    try {
        const querySnapshot = await getDocs(
            query(collection(db, "Tasks"), where("project", "==", projectPath))
        );

        const results = await Promise.allSettled(
            querySnapshot.docs.map((taskDoc) => deleteDoc(taskDoc.ref))
        );
        invalidate(tasksKey(projectId), "task:", "taskCount:");
        const failed = results.filter((r) => r.status === "rejected").length;
        if (failed > 0) {
            return {
                success: false,
                message: `Could not delete ${failed} of ${results.length} tasks`,
            };
        }

        return {
            success: true,
            message: "All tasks for the project deleted successfully",
        };
    } catch (error) {
        console.error("Error deleting tasks:", error);
        return { success: false, message: getErrorMessage(error) };
    }
};

/** Cached: shares the `project:{id}` read with fetchprojectById on the board. */
export const fetchProjectWorkFlow = async (projectId: string): Promise<string[]> => {
    try {
        const project = await getProject(projectId);
        return project?.workflow || [];
    } catch (error) {
        console.error("Error fetching workflow:", error);
        return [];
    }
};

/**
 * Updates a project's editable fields (name, description, workflow).
 *
 * The edit form passes back the whole document it loaded. Writing all of it
 * would overwrite `collabs` with a stale copy (dropping anyone who joined in
 * the meantime) and let a client rewrite `creator`, so only the editable
 * fields are written.
 */
export const editprojectHandler = async (
    projectId: string,
    updatedProject: ProjectUpdate
): Promise<MutationResult | NotAllowed> => {
    try {
        const allowed = await UserIsCreator_P(projectId);
        if (!allowed) {
            return "NA";
        }

        const changes: Partial<Pick<Project, "projectName" | "description" | "workflow">> = {};
        if (updatedProject.projectName !== undefined) changes.projectName = updatedProject.projectName;
        if (updatedProject.description !== undefined) changes.description = updatedProject.description;
        if (updatedProject.workflow !== undefined) changes.workflow = updatedProject.workflow;

        if (Object.keys(changes).length === 0) {
            return { success: false, message: "Nothing to update" };
        }

        try {
            await updateDoc(doc(db, "Projects", projectId), changes);
        } finally {
            invalidate(projectKey(projectId));
            await invalidateProjectLists();
        }
        return { success: true, message: "Project updated successfully" };
    } catch (error) {
        console.error("Error updating project:", error);
        return { success: false, message: getErrorMessage(error) };
    }
};

/**
 * Adds the signed-in user to a project's collaborators. `code` is the project
 * ID. `User` is kept for compatibility; it must be the signed-in user's UID.
 * Throws on failure.
 */
export const joinproject = async (code: string, User: string | null): Promise<boolean> => {
    const projectId = code.trim();
    if (!projectId || projectId.includes("/")) {
        throw new Error("Invalid project code.");
    }

    const uid = await getCurrentUserUID();
    if (!uid) {
        throw new Error("No user is currently logged in.");
    }
    if (User && User !== uid) {
        throw new Error("Can only join a project as the signed-in user.");
    }

    // A blind arrayUnion: non-members cannot read the project (see
    // firestore.rules), and arrayUnion is idempotent and race-free. It fails
    // with not-found if the code does not match a project.
    try {
        await updateDoc(doc(db, "Projects", projectId), {
            collabs: arrayUnion(`/Users/${uid}`),
        });
    } finally {
        invalidate(projectsKey(uid), projectKey(projectId));
    }
    return true;
};

/** Toggles a project in the user's favourites. Resolves to the new state. */
export const setFavoriteProjects = async (projectId: string): Promise<boolean> => {
    const uid = await getCurrentUserUID();
    if (!uid) {
        throw new Error("No user is currently logged in.");
    }
    const userRef = doc(db, "Users", uid);

    // A transaction so two quick toggles (or two tabs) cannot both read the
    // same "before" state and leave the favourite in the wrong state.
    try {
        return await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists()) {
            throw new Error("User profile not found.");
        }
        const favProjects = (userDoc.data() as User).Fav || [];
        const isAlreadyFav = favProjects.includes(projectId);
        transaction.update(userRef, {
            Fav: isAlreadyFav ? arrayRemove(projectId) : arrayUnion(projectId),
        });
        return !isAlreadyFav;
        });
    } finally {
        invalidate(userKey(uid));
    }
};

export const checkProjectFavoriteStatus = async (projectId: string): Promise<boolean> => {
    try {
        const uid = await getCurrentUserUID();
        if (!uid) return false;
        // Cached: every project card asks, but the user doc is read once.
        const user = await fetchUserDoc(uid);
        return (user?.Fav || []).includes(projectId);
    } catch (error) {
        console.error("Error checking favorite status:", error);
        return false;
    }
};

export const fetchFavoriteProjects = async (): Promise<ProjectWithId[]> => {
    try {
        const uid = await getCurrentUserUID();
        if (!uid) {
            throw new Error("No user is currently logged in.");
        }

        // Both reads are cached and independent: run them together.
        const [user, allProjects] = await Promise.all([
            fetchUserDoc(uid),
            getUserProjects(`/Users/${uid}`),
        ]);
        const favoriteProjectIds = user?.Fav || [];
        if (favoriteProjectIds.length === 0) {
            return [];
        }

        // Only projects the user can still see (deleted or left projects drop out).
        return allProjects.filter((project) => favoriteProjectIds.includes(project.id));
    } catch (error) {
        console.error("Error fetching favorite projects:", error);
        return [];
    }
};
