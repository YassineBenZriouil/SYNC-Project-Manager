import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Nav from "../site/nav";
import Notallowed from "../site/notAllowed";

import XHome from "../site/xhome";
import XProjects from "../site/xprojects";
import TasksIndex from "../site/tasksIndex";

import Xaddproject from "../site/projects/xaddproject";
import Xeditproject from "../site/projects/xeditproject";
import Xdeleteproject from "../site/projects/xdeleteproject";
import Xjoinproject from "../site/projects/xjoinproject";

import Xaddtask from "../site/tasks/xaddtask";
import Xdeletetask from "../site/tasks/xdeletetask";
import Xedittask from "../site/tasks/xedittask";
import Xtaskinside from "../site/tasks/xtaskinside";
import { RouteSkeleton } from "../site/ui/skeletons";
import { loadBoardPage } from "./loaders";

// The board (and @hello-pangea/dnd) loads on demand; its Suspense fallback
// is the board's own skeleton, inside the shell, so the sidebar stays put.
const Xtasks = lazy(loadBoardPage);

function BoardRoute() {
    const { pathname } = useLocation();
    return (
        <Suspense fallback={<RouteSkeleton pathname={pathname} />}>
            <Xtasks />
        </Suspense>
    );
}

/**
 * YBZ app shell: fixed 200px sidebar on desktop (content sits in
 * md:pl-sidebar), bottom tab bar on phones (content pads for it). The page
 * itself is the one scroll container, which keeps drag and drop simple.
 */
const DashboardLayout = () => {
    // Fetch the board chunk in the background once the first page is up.
    useEffect(() => {
        const id = setTimeout(() => void loadBoardPage(), 1500);
        return () => clearTimeout(id);
    }, []);

    return (
        <div className="min-h-dvh bg-bg-page text-text-primary">
            <Nav />
            <main className="min-h-dvh pb-[calc(var(--ybz-size-tab-bar)+env(safe-area-inset-bottom))] md:pb-0 md:pl-sidebar">
                <Routes>
                    <Route path="/" element={<XHome />} />
                    <Route path="/xprojects" element={<XProjects />} />
                    <Route path="/tasks" element={<TasksIndex />} />
                    <Route path="/xaddproject" element={<Xaddproject />} />
                    <Route path="/xeditproject/:projectId" element={<Xeditproject />} />
                    <Route path="/xdeleteproject/:projectId" element={<Xdeleteproject />} />
                    <Route path="/xtasks/:projectId" element={<BoardRoute />} />
                    <Route path="/xaddtask/:projectId" element={<Xaddtask />} />
                    <Route path="/xdeletetask/:taskId" element={<Xdeletetask />} />
                    <Route path="/xedittask/:taskId" element={<Xedittask />} />
                    <Route path="/xjoinproject" element={<Xjoinproject />} />
                    <Route path="/notallowed" element={<Notallowed />} />
                    <Route path="/xtaskinside/:taskId" element={<Xtaskinside />} />
                </Routes>
            </main>
        </div>
    );
};

export default DashboardLayout;
