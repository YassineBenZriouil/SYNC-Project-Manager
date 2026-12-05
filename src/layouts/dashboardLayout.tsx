import { Routes, Route } from "react-router-dom";
import { AliveScope, KeepAlive } from "react-activation";

import Nav from "../site/nav";
import Notallowed from "../site/notAllowed";

import XHome from "../site/xhome";
import XProjects from "../site/xprojects";
import Xtasks from "../site/xtasks";

import Xaddproject from "../site/projects/xaddproject";
import Xeditproject from "../site/projects/xeditproject";
import Xdeleteproject from "../site/projects/xdeleteproject";
import Xjoinproject from "../site/projects/xjoinproject";

import Xaddtask from "../site/tasks/xaddtask";
import Xdeletetask from "../site/tasks/xdeletetask";
import Xedittask from "../site/tasks/xedittask";
import Xtaskinside from "../site/tasks/xtaskinside";

const DashboardLayout = () => {
    return (
        <div className="flex min-h-screen w-full overflow-x-hidden">
            <Nav />
            <div className="flex-1">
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
                        <Route path="/xaddproject" element={<Xaddproject />} />
                        <Route
                            path="/xeditproject/:projectId"
                            element={<Xeditproject />}
                        />
                        <Route
                            path="/xdeleteproject/:projectId"
                            element={<Xdeleteproject />}
                        />
                        <Route path="/xtasks/:projectId" element={<Xtasks />} />
                        <Route
                            path="/xaddtask/:projectId"
                            element={<Xaddtask />}
                        />
                        <Route
                            path="/xdeletetask/:taskId"
                            element={<Xdeletetask />}
                        />
                        <Route
                            path="/xedittask/:taskId"
                            element={<Xedittask />}
                        />
                        <Route
                            path="/xjoinproject"
                            element={<Xjoinproject />}
                        />
                        <Route path="/notallowed" element={<Notallowed />} />

                        <Route
                            path="/xtaskinside/:taskId"
                            element={<Xtaskinside />}
                        />
                    </Routes>
                </AliveScope>
            </div>
        </div>
    );
};

export default DashboardLayout;
