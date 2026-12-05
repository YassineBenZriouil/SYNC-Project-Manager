import { BtnLink } from "../utility/btn";
import HeroThreads from "../components/heroThreads";
import BoardPreview from "./boardPreview";
import { Container, CtaBand, FeatureGrid, SectionHeading } from "./sections";

const steps = [
    {
        n: "01",
        title: "Create a project",
        text: "Name it, describe it and pick the workflow states your team uses, in the order work moves.",
    },
    {
        n: "02",
        title: "Share the code",
        text: "Every project has a code. Send it to a teammate; they paste it once and they are in.",
    },
    {
        n: "03",
        title: "Move the work",
        text: "Add tasks, then drag them from state to state. Everyone sees the same board.",
    },
];

export default function Home() {
    return (
        <>
            {/* Hero. The headline uses a landing-only display size, larger than
                the app's type scale (as LTB Home does); everything else is on
                the scale. The Threads background is a documented motion-rule
                exception (components/reactbits/Threads.tsx). */}
            <section className="relative isolate overflow-hidden border-b border-border-default">
                <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[38%] -z-10 md:top-[30%]">
                    <HeroThreads />
                </div>
                <Container className="flex min-h-[min(calc(100dvh-4rem),860px)] flex-col pb-[36vh] pt-16 md:pb-56 md:pt-28">
                    <p className="eyebrow">Project manager for small teams</p>
                    <h1 className="mt-5 text-[2.75rem] font-bold leading-[1.02] tracking-[-0.045em] text-text-primary md:text-[5rem]">
                        Every project,
                        <br />
                        in sync.
                    </h1>
                    <p className="mt-6 max-w-[34rem] text-[1.0625rem] leading-[1.6] text-text-secondary md:text-[1.125rem]">
                        Create a project, invite your team with a code and move work across one shared
                        board. Nothing to configure, nothing to learn.
                    </p>
                    <div className="mt-9 flex flex-wrap gap-2">
                        <BtnLink to="/register" icon="arrowRight" className="flex-row-reverse">
                            Get started
                        </BtnLink>
                        <BtnLink to="/login" variant="ghost" pair>
                            Log in
                        </BtnLink>
                    </div>
                </Container>
            </section>

            {/* The product, drawn in its own components. */}
            <section className="py-16 md:py-24">
                <Container>
                    <SectionHeading
                        eyebrow="The board"
                        title="See where everything stands."
                        lead="Each project is a board. Columns are your workflow, cards are the work. Pick one up, drop it in the next state, and the whole team sees it move."
                    />
                    <div className="mt-10 md:mt-12">
                        <BoardPreview />
                    </div>
                </Container>
            </section>

            <section className="border-t border-border-default py-16 md:py-24">
                <Container>
                    <SectionHeading
                        eyebrow="Features"
                        title="What a small team needs. Nothing it doesn't."
                    />
                    <div className="mt-10 md:mt-12">
                        <FeatureGrid />
                    </div>
                </Container>
            </section>

            <section className="border-t border-border-default py-16 md:py-24">
                <Container>
                    <SectionHeading eyebrow="How it works" title="Three steps to a shared board." />
                    <ol className="mt-10 grid grid-cols-1 gap-8 md:mt-12 md:grid-cols-3 md:gap-6">
                        {steps.map((step) => (
                            <li key={step.n} className="border-t border-border-input pt-5">
                                <span className="text-caption font-medium tabular-nums text-text-muted">{step.n}</span>
                                <h3 className="mt-3 text-title text-text-primary">{step.title}</h3>
                                <p className="mt-2 text-[0.875rem] leading-[1.6] text-text-muted">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </Container>
            </section>

            <div className="border-t border-border-default">
                <CtaBand />
            </div>
        </>
    );
}
