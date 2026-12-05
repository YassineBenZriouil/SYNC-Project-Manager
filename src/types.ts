import type { Timestamp } from "firebase/firestore";

/**
 * Firestore data model.
 *
 * Collections:
 *   Users/{uid}       -> User
 *   Projects/{id}     -> Project
 *   Tasks/{id}        -> Task
 *
 * Cross-document references are stored as plain path strings, not
 * Firestore DocumentReferences. Note the inconsistent leading slash, which
 * is what existing data uses and what the queries match against.
 */

/** Reference to a user document, e.g. "/Users/abc123". */
export type UserPath = `/Users/${string}`;

/** Reference to a project document, e.g. "Projects/xyz789" (no leading slash). */
export type ProjectPath = `Projects/${string}`;

/** Users/{uid}: written on registration, `Fav` toggled from project cards. */
export type User = {
    userName: string;
    email: string;
    /** IDs of projects this user marked as favourite. */
    Fav?: string[];
};

/** Projects/{id} */
export type Project = {
    projectName: string;
    description: string;
    /** Ordered list of workflow state names; the first one is the initial task state. */
    workflow: string[];
    creator: UserPath;
    /** Users who joined the project with its code. */
    collabs?: UserPath[];
    /** Written as a JS Date, read back as a Firestore Timestamp. */
    createdAt: Timestamp;
    /** Legacy field some older documents may carry. */
    tasks?: { taskname: string }[];
};

/** Tasks/{id} */
export type Task = {
    taskName: string;
    description: string;
    /** "YYYY-MM-DD" from an <input type="date">. */
    dueDate: string;
    details: string;
    steps: string[];
    creator: UserPath;
    project: ProjectPath;
    /** Workflow state name the task currently sits in. */
    state: string;
    /** Written as a JS Date, read back as a Firestore Timestamp. */
    createdAt: Timestamp;
    /** Email of the last user who moved the task between states. */
    EditedBy?: string | null;
};

/** A document's data together with its Firestore document ID. */
export type WithId<T> = T & { id: string };

export type ProjectWithId = WithId<Project>;
export type TaskWithId = WithId<Task>;

/** Shape passed to `addDoc` when creating a project. */
export type NewProject = Pick<Project, "projectName" | "description" | "workflow" | "creator"> & {
    createdAt: Date;
};

/** Shape passed to `addDoc` when creating a task (the state is added by the handler). */
export type NewTask = Omit<Task, "state" | "createdAt" | "EditedBy"> & {
    createdAt: Date;
};

/** Fields that may be written back when editing a project. */
export type ProjectUpdate = Partial<Omit<Project, "createdAt">> & {
    createdAt?: Timestamp | Date;
};

/** Fields that may be written back when editing a task. */
export type TaskUpdate = Partial<Task>;

/** Result object returned by the mutating DB helpers. */
export type MutationResult = { success: boolean; message: string };

/** Returned instead of a result when the current user is not the document's creator. */
export type NotAllowed = "NA";
