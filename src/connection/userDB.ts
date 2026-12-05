import { collection, query, getDocs, getDoc, doc, where, getCountFromServer, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { cached, DEFAULT_TTL, invalidate, peek, prime } from "./cache";
import type { Project, ProjectWithId, Task, TaskWithId, User, UserPath } from "../types";

/** Read through a function so TypeScript doesn't keep the pre-await narrowing. */
const currentUser = () => auth.currentUser;

/**
 * UID of the signed-in Firebase user, or null when nobody is signed in.
 *
 * Waits for Firebase Auth to finish restoring a persisted session first, so it
 * is safe to call right after a page load. Once a user is known it answers
 * without waiting. The UID is also the ID of the user's `Users/{uid}`
 * document (see register.tsx).
 */
export const getCurrentUserUID = async (): Promise<string | null> => {
    const known = auth.currentUser;
    if (known) return known.uid;
    await auth.authStateReady();
    return currentUser()?.uid ?? null;
};

/** `/Users/{uid}` path of the signed-in user, or null. */
export const getCurrentUserPath = async (): Promise<UserPath | null> => {
    const uid = await getCurrentUserUID();
    return uid ? `/Users/${uid}` : null;
};

/** Email of the signed-in user, or null. */
export const getCurrentUserEmail = async (): Promise<string | null> => {
    const known = auth.currentUser;
    if (known) return known.email;
    await auth.authStateReady();
    return currentUser()?.email ?? null;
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

// ---------------------------------------------------------------------------
// Shared, cached reads. Every page goes through these, so a document or query
// is read at most once per freshness window however many components ask.
// Cache keys (see cache.ts):
//   user:{uid}          Users/{uid} (null when missing)
//   projects:{uid}      projects the user created or joined (both queries)
//   project:{id}        Projects/{id} (null when missing)
//   tasks:{projectId}   a project's tasks (the board query)
//   task:{id}           Tasks/{id} (null when missing)
//   taskCount:{uid}     number of tasks the user created
// ---------------------------------------------------------------------------

export const userKey = (uid: string) => `user:${uid}`;
export const projectsKey = (uid: string) => `projects:${uid}`;
export const projectKey = (projectId: string) => `project:${projectId}`;
export const tasksKey = (projectId: string) => `tasks:${projectId}`;
export const taskKey = (taskId: string) => `task:${taskId}`;
export const taskCountKey = (uid: string) => `taskCount:${uid}`;

/** Users/{uid}, or null when the document does not exist. Cached. */
export const fetchUserDoc = (uid: string): Promise<User | null> =>
    cached(userKey(uid), DEFAULT_TTL, async () => {
        const snap = await getDoc(doc(db, "Users", uid));
        return snap.exists() ? (snap.data() as User) : null;
    });

/** Writes the signed-in user's profile document (registration). */
export const createUserDoc = async (uid: string, data: Pick<User, "userName" | "email">): Promise<void> => {
    await setDoc(doc(db, "Users", uid), data);
    invalidate(userKey(uid));
};

/** Projects/{id}, or null when it does not exist. Cached. */
export const getProject = (projectId: string): Promise<Project | null> =>
    cached(projectKey(projectId), DEFAULT_TTL, async () => {
        const snap = await getDoc(doc(db, "Projects", projectId));
        return snap.exists() ? (snap.data() as Project) : null;
    });

/** Tasks/{id}, or null when it does not exist. Cached. */
export const getTask = (taskId: string): Promise<Task | null> =>
    cached(taskKey(taskId), DEFAULT_TTL, async () => {
        const snap = await getDoc(doc(db, "Tasks", taskId));
        return snap.exists() ? (snap.data() as Task) : null;
    });

/**
 * Projects the given user created or joined, deduplicated (two queries in
 * parallel). Cached, and each project also seeds `project:{id}` so opening
 * its board or edit page costs no extra read.
 */
export const getUserProjects = (userPath: UserPath): Promise<ProjectWithId[]> => {
    const uid = userPath.slice("/Users/".length);
    return cached(projectsKey(uid), DEFAULT_TTL, async () => {
        const projectsRef = collection(db, "Projects");
        const [creatorSnapshot, collabsSnapshot] = await Promise.all([
            getDocs(query(projectsRef, where("creator", "==", userPath))),
            getDocs(query(projectsRef, where("collabs", "array-contains", userPath))),
        ]);

        const projectsMap = new Map<string, ProjectWithId>();
        for (const snapshot of [creatorSnapshot, collabsSnapshot]) {
            snapshot.docs.forEach((d) => {
                if (!projectsMap.has(d.id)) {
                    const project = d.data() as Project;
                    projectsMap.set(d.id, { id: d.id, ...project });
                    prime(projectKey(d.id), project);
                }
            });
        }
        return Array.from(projectsMap.values());
    });
};

/** A project's tasks (the board query). Cached; each task seeds `task:{id}`. */
export const getProjectTasks = (projectId: string): Promise<TaskWithId[]> =>
    cached(tasksKey(projectId), DEFAULT_TTL, async () => {
        const snapshot = await getDocs(
            query(collection(db, "Tasks"), where("project", "==", `Projects/${projectId}`))
        );
        return snapshot.docs.map((d): TaskWithId => {
            const task = d.data() as Task;
            prime(taskKey(d.id), task);
            return { id: d.id, ...task };
        });
    });

/** Synchronous cached reads for initial render state (undefined = not loaded yet). */
export const peekUserProjects = (uid: string) => peek<ProjectWithId[]>(projectsKey(uid));
export const peekProject = (projectId: string) => peek<Project | null>(projectKey(projectId));
export const peekProjectTasks = (projectId: string) => peek<TaskWithId[]>(tasksKey(projectId));
export const peekTask = (taskId: string) => peek<Task | null>(taskKey(taskId));

// ---------------------------------------------------------------------------
// Membership checks: reuse the cached project / task document instead of
// reading it again (the page asking usually loaded it already). Creator and
// collaborator fields are enforced again by the security rules on write.
// ---------------------------------------------------------------------------

/** True when the signed-in user created the project. Throws if it does not exist. */
export const UserIsCreator_P = async (projectId: string): Promise<boolean> => {
    const [userPath, project] = await Promise.all([requireCurrentUserPath(), getProject(projectId)]);
    if (!project) {
        throw new Error("Project not found");
    }
    return project.creator === userPath;
};

/** True when the signed-in user created the task. Throws if it does not exist. */
export const UserIsCreator_T = async (taskId: string): Promise<boolean> => {
    const [userPath, task] = await Promise.all([requireCurrentUserPath(), getTask(taskId)]);
    if (!task) {
        throw new Error("Task not found");
    }
    return task.creator === userPath;
};

/** True when the signed-in user is the creator or a collaborator of the project. */
export const UserIsMember_P = async (projectId: string): Promise<boolean> => {
    const userPath = await getCurrentUserPath();
    if (!userPath) return false;
    const project = await getProject(projectId);
    if (!project) return false;
    return project.creator === userPath || (project.collabs ?? []).includes(userPath);
};

// ---------------------------------------------------------------------------
// Dashboard counts. Projects and collaborators are derived from the shared
// project list (the same two queries the Projects page and the favourites
// use), instead of three separate queries.
// ---------------------------------------------------------------------------

/** Collaborators across the projects the user created. */
export const fetchTotalCollabs = async (): Promise<number> => {
    const userPath = await requireCurrentUserPath();
    const projects = await getUserProjects(userPath);
    return projects.reduce(
        (total, project) =>
            project.creator === userPath && Array.isArray(project.collabs)
                ? total + project.collabs.length
                : total,
        0
    );
};

/** Projects the user created or joined, each counted once. */
export const fetchTotalProjects = async (): Promise<number> => {
    const userPath = await requireCurrentUserPath();
    return (await getUserProjects(userPath)).length;
};

/**
 * Tasks the user created. A server-side count aggregation: one read per
 * 1000 matching index entries instead of downloading every task document.
 */
export const fetchTotalTasks = async (): Promise<number> => {
    const userPath = await requireCurrentUserPath();
    const uid = userPath.slice("/Users/".length);
    return cached(taskCountKey(uid), DEFAULT_TTL, async () => {
        const snapshot = await getCountFromServer(
            query(collection(db, "Tasks"), where("creator", "==", userPath))
        );
        return snapshot.data().count;
    });
};
