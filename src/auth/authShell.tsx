import type { ReactNode } from "react";

type AuthShellProps = {
    title: string;
    lead: ReactNode;
    children: ReactNode;
    footer: ReactNode;
};

/** The frame shared by the log-in, register and account screens: a 400px column. */
export default function AuthShell({ title, lead, children, footer }: AuthShellProps) {
    return (
        <section className="flex flex-1 items-start justify-center px-5 pb-16 pt-12 md:items-center md:py-20">
            <div className="w-full max-w-panel">
                <h1 className="page-title">{title}</h1>
                <p className="mt-2 text-[0.9rem] leading-[1.5] text-text-muted">{lead}</p>
                <div className="card mt-8">{children}</div>
                <p className="mt-6 text-[0.85rem] text-text-muted">{footer}</p>
            </div>
        </section>
    );
}
