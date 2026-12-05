import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    query,
    where,
    getDocs,
    updateDoc,
    getDoc,
} from "firebase/firestore";

import { db } from "../firebase";
import { getCurrentUserEmail, getCurrentUserPath, UserIsCreator_T } from "./userDB";
import { fetchCurrentUserprojects, fetchProjectWorkFlow } from "./projectDB";
import { getErrorMessage } from "../utility/errors";
import type {
    MutationResult,
    NewTask,
    NotAllowed,
    ProjectPath,
    Task,
    TaskUpdate,
    TaskWithId,
} from "../types";

/** Creates a task in the project's first workflow state. Resolves to its ID; throws on failure. */
export const addtaskhandler = async (task: NewTask, projectId: string): Promise<string> => {
    const userPath = await getCurrentUserPath();
    if (!userPath) {
        throw new Error("No user is currently logged in.");
    }
    if (task.creator !== userPath) {
        throw new Error("A task can only be created for the signed-in user.");
    }
    if (task.project !== `Projects/${projectId}`) {
        throw new Error("Task does not belong to this project.");
    }

    const workflow = await fetchProjectWorkFlow(projectId);
    if (workflow.length === 0) {
        throw new Error("Workflow is empty or undefined.");
    }

    const docRef = await addDoc(collection(db, "Tasks"), { ...task, state: workflow[0] });
    return docRef.id;
};

const queryProjectTasks = async (projectId: string): Promise<TaskWithId[]> => {
    const projectPath: ProjectPath = `Projects/${projectId}`;
    const snapshot = await getDocs(
        query(collection(db, "Tasks"), where("project", "==", projectPath))
    );
    return snapshot.docs.map((d): TaskWithId => ({ id: d.id, ...(d.data() as Task) }));
};

export const fetchProjectTasks = async (projectId: string | undefined): Promise<TaskWithId[]> => {
    if (!projectId) {
        return [];
    }
    try {
        if (!(await getCurrentUserPath())) {
            return [];
        }
        return await queryProjectTasks(projectId);
    } catch (error) {
        console.error("Error fetching tasks for project:", error);
        return [];
    }
};

/**
 * Case-insensitive search over task names and descriptions.
 *
 * With `projectId`, searches that project's tasks only (what the board
 * wants). Without it, searches the tasks of every project the user belongs
 * to. Previously this downloaded every task in the database, so results
 * from other users' projects leaked onto the board.
 */
export const searchtaskByQuery = async (
    searchQuery: string,
    projectId?: string
): Promise<TaskWithId[]> => {
    const needle = searchQuery.trim().toLowerCase();

    let tasks: TaskWithId[];
    if (projectId) {
        tasks = await queryProjectTasks(projectId);
    } else {
        const projects = await fetchCurrentUserprojects();
        tasks = (await Promise.all(projects.map((p) => queryProjectTasks(p.id)))).flat();
    }

    if (!needle) return tasks;
    return tasks.filter(
        (task) =>
            (task.taskName ?? "").toLowerCase().includes(needle) ||
            (task.description ?? "").toLowerCase().includes(needle)
    );
};

export const deletetaskHandler = async (
    TaskId: string
): Promise<MutationResult | NotAllowed> => {
    if (!TaskId) {
        return { success: false, message: "Invalid Task ID" };
    }

    try {
        const allowed = await UserIsCreator_T(TaskId);
        if (!allowed) {
            return "NA";
        }
        await deleteDoc(doc(db, "Tasks", TaskId));
        return { success: true, message: "Task deleted successfully" };
    } catch (error) {
        console.error("Error deleting task:", error);
        return { success: false, message: getErrorMessage(error) };
    }
};

/**
 * Updates a task's editable fields (name, description, due date, details,
 * steps).
 *
 * The edit form passes back the whole document it loaded. Writing all of it
 * would revert `state` if someone moved the task on the board meanwhile, and
 * would let a client rewrite `creator` or move the task to another project,
 * so only the editable fields are written.
 */
export const edittaskHandler = async (
    taskId: string | undefined,
    updatedTask: TaskUpdate
): Promise<MutationResult> => {
    if (!taskId || typeof updatedTask !== "object" || updatedTask === null) {
        return { success: false, message: "Invalid task data" };
    }

    try {
        const allowed = await UserIsCreator_T(taskId);
        if (!allowed) {
            return { success: false, message: "Unauthorized to edit this task" };
        }

        const changes: Partial<Pick<Task, "taskName" | "description" | "dueDate" | "details" | "steps">> = {};
        if (updatedTask.taskName !== undefined) changes.taskName = updatedTask.taskName;
        if (updatedTask.description !== undefined) changes.description = updatedTask.description;
        if (updatedTask.dueDate !== undefined) changes.dueDate = updatedTask.dueDate;
        if (updatedTask.details !== undefined) changes.details = updatedTask.details;
        if (updatedTask.steps !== undefined) changes.steps = updatedTask.steps;

        if (Object.keys(changes).length === 0) {
            return { success: false, message: "Nothing to update" };
        }

        await updateDoc(doc(db, "Tasks", taskId), changes);
        return { success: true, message: "Task updated successfully" };
    } catch (error) {
        console.error("Error updating task:", error);
        return { success: false, message: getErrorMessage(error) };
    }
};

export const fetchtaskById = async (taskId: string): Promise<Task | null> => {
    const taskSnapshot = await getDoc(doc(db, "Tasks", taskId));
    return taskSnapshot.exists() ? (taskSnapshot.data() as Task) : null;
};

/**
 * Moves a task to another workflow state (any project member may do this).
 *
 * Throws on failure so the board can roll its optimistic update back; it
 * used to log and swallow the error, which left the UI out of sync.
 */
export const changetaskstate = async (taskId: string, state: string): Promise<void> => {
    const editor = await getCurrentUserEmail();
    if (!editor) {
        throw new Error("No user is currently logged in.");
    }
    try {
        await updateDoc(doc(db, "Tasks", taskId), { state, EditedBy: editor });
    } catch (error) {
        console.error("Error updating task state:", error);
        throw error;
    }
};
