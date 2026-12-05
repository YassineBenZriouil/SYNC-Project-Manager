import { fetchTotalTasks, fetchUserDoc, getCurrentUserPath, getProject, getProjectTasks, getTask, getUserProjects } from "./userDB";

/**
 * Warm-up helpers: start reads early so the page that needs them finds the
 * data already cached (or in flight, sharing the same request). They never
 * throw and resolve to nothing; failures are left for the page's own call
 * to retry and report.
 */

const quietly = (promises: Promise<unknown>[]): Promise<void> =>
    Promise.allSettled(promises).then(() => undefined);

/**
 * Everything the dashboard shell and Home show: the project list (Projects,
 * Home counts, favourites, Tasks index), the user doc (favourite stars) and
 * the task count. `useAuth` calls this as soon as a signed-in user is known,
 * in parallel with the dashboard chunk download.
 */
export const prefetchDashboard = async (): Promise<void> => {
    const userPath = await getCurrentUserPath();
    if (!userPath) return;
    const uid = userPath.slice("/Users/".length);
    await quietly([getUserProjects(userPath), fetchUserDoc(uid), fetchTotalTasks()]);
};

/** A board: its project (title + workflow) and its tasks. Call on hover/focus of a board link. */
export const prefetchBoard = (projectId: string): Promise<void> =>
    quietly([getProject(projectId), getProjectTasks(projectId)]);

/** A task detail/edit page. Call on hover/focus of a task card. */
export const prefetchTask = (taskId: string): Promise<void> => quietly([getTask(taskId)]);
