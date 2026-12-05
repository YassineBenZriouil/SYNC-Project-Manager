import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    fetchTotalCollabs,
    fetchTotalProjects,
    fetchTotalTasks,
} from "../connection/userDB";
import { BtnLink } from "../utility/btn";
import Icon, { type IconName } from "../components/icon";
import HomeGrid from "../components/homeGrid";

const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 5) return "Good evening";
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
};

const shortcuts: { to: string; icon: IconName; title: string; text: string }[] = [
    { to: "/xprojects", icon: "folder", title: "Projects", text: "Every project you created or joined." },
    { to: "/tasks", icon: "board", title: "Board", text: "Pick up where you left off." },
    { to: "/xjoinproject", icon: "key", title: "Join with a code", text: "Paste a code a teammate sent you." },
];

export default function Home() {
    const [totalCollabers, setTotalCollabers] = useState(0);
    const [totalProjects, setTotalProjects] = useState(0);
    const [totalTasks, setTotalTasks] = useState(0);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [collabs, projects, tasks] = await Promise.all([
                    fetchTotalCollabs(),
                    fetchTotalProjects(),
                    fetchTotalTasks(),
                ]);
                setTotalCollabers(collabs);
                setTotalProjects(projects);
                setTotalTasks(tasks);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoaded(true);
            }
        };

        fetchData();
    }, []);

    const stats = [
        { label: "Projects", value: totalProjects, icon: "folder" as const },
        { label: "Tasks", value: totalTasks, icon: "list" as const },
        { label: "Members", value: totalCollabers, icon: "users" as const },
    ];

    return (
        <div className="page max-w-[1160px]">
            {/* Welcome banner. The grid behind it is React Bits ShapeGrid, a
                documented motion-rule exception (components/reactbits/ShapeGrid.tsx). */}
            <section className="relative isolate overflow-hidden rounded-card-mobile border border-border-subtle bg-surface-card md:rounded-card">
                <div className="absolute inset-0 -z-10" aria-hidden="true">
                    <HomeGrid />
                </div>
                <div className="flex flex-col items-start gap-6 p-6 md:flex-row md:min-h-[220px] md:items-end md:justify-between md:p-10">
                    <div className="pointer-events-none">
                        <p className="eyebrow">Home</p>
                        <h1 className="mt-3 text-headline-mobile text-text-primary md:text-[2.5rem] md:leading-[1.1] md:tracking-[-0.045em]">
                            {greeting()}.
                        </h1>
                        <p className="mt-2 max-w-[30rem] text-[0.9rem] leading-[1.5] text-text-muted">
                            Your workspace at a glance. Start something new or open a board.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <BtnLink to="/xjoinproject" variant="ghost" pair icon="key">
                            Join with a code
                        </BtnLink>
                        <BtnLink to="/xaddproject" icon="plus">
                            New project
                        </BtnLink>
                    </div>
                </div>
            </section>

            <section aria-label="Totals" className="mt-stack-lg grid grid-cols-3 gap-stack-sm md:gap-stack-lg">
                {stats.map((stat) => (
                    <div key={stat.label} className="card" aria-live="polite">
                        <div className="flex items-center justify-between">
                            <p className="eyebrow truncate">{stat.label}</p>
                            <span className="hidden text-text-ghost md:inline">
                                <Icon name={stat.icon} size={14} />
                            </span>
                        </div>
                        {loaded ? (
                            <p className="mt-4 text-display-mobile tabular-nums text-text-primary md:text-[2rem] md:tracking-[-0.03em]">
                                {stat.value}
                            </p>
                        ) : (
                            <div className="skeleton mt-4 h-8 w-14" aria-label="Loading" />
                        )}
                    </div>
                ))}
            </section>

            <section className="mt-stack-2xl">
                <h2 className="eyebrow mb-stack-md">Shortcuts</h2>
                <ul className="grid grid-cols-1 gap-stack-lg md:grid-cols-3">
                    {shortcuts.map((item) => (
                        <li key={item.to}>
                            <Link to={item.to} className="card card-interactive group flex items-start gap-4">
                                <span className="mt-0.5 text-text-muted transition-colors duration-150 group-hover:text-text-primary motion-reduce:transition-none">
                                    <Icon name={item.icon} size={16} />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-title text-text-primary">{item.title}</span>
                                    <span className="mt-1 block text-body text-text-muted">{item.text}</span>
                                </span>
                                <span className="mt-0.5 text-text-ghost transition-colors duration-150 group-hover:text-text-primary motion-reduce:transition-none">
                                    <Icon name="arrowRight" size={16} />
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
