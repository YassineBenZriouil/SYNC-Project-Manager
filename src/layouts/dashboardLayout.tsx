import { Routes, Route } from "react-router-dom";
import { AliveScope, KeepAlive } from "react-activation";

import Nav from "../site/nav";
import Notallowed from "../site/notAllowed";

import XHome from "../site/xhome";
import XProjects from "../site/xprojects";
import Xtasks from "../site/xtasks";
import TasksIndex from "../site/tasksIndex";

import Xaddproject from "../site/projects/xaddproject";
import Xeditproject from "../site/projects/xeditproject";
import Xdeleteproject from "../site/projects/xdeleteproject";
import Xjoinproject from "../site/projects/xjoinproject";

import Xaddtask from "../site/tasks/xaddtask";
import Xdeletetask from "../site/tasks/xdeletetask";
import Xedittask from "../site/tasks/xedittask";
import Xtaskinside from "../site/tasks/xtaskinside";

/**
 * YBZ app shell: fixed 200px sidebar on desktop (content sits in
 * md:pl-sidebar), bottom tab bar on phones (content pads for it). The page
 * itself is the one scroll container, which keeps drag and drop simple.
 */
const DashboardLayout = () => {
    return (
        <div className="min-h-dvh bg-bg-page text-text-primary">
            <Nav />
            <main className="min-h-dvh pb-[calc(var(--ybz-size-tab-bar)+env(safe-area-inset-bottom))] md:pb-0 md:pl-sidebar">
                <AliveScope>
                    <Routes>
                        <Route path="/" element={<XHome />} />
                        <Route
                            path="/xprojects"
                            element={
                                <KeepAlive>
                                    <XProjects />
                                </KeepAlive>
                            }
                        />
                        <Route path="/tasks" element={<TasksIndex />} />
                        <Route path="/xaddproject" element={<Xaddproject />} />
                        <Route path="/xeditproject/:projectId" element={<Xeditproject />} />
                        <Route path="/xdeleteproject/:projectId" element={<Xdeleteproject />} />
                        <Route path="/xtasks/:projectId" element={<Xtasks />} />
                        <Route path="/xaddtask/:projectId" element={<Xaddtask />} />
                        <Route path="/xdeletetask/:taskId" element={<Xdeletetask />} />
                        <Route path="/xedittask/:taskId" element={<Xedittask />} />
                        <Route path="/xjoinproject" element={<Xjoinproject />} />
                        <Route path="/notallowed" element={<Notallowed />} />
                        <Route path="/xtaskinside/:taskId" element={<Xtaskinside />} />
                    </Routes>
                </AliveScope>
            </main>
        </div>
    );
};

export default DashboardLayout;
