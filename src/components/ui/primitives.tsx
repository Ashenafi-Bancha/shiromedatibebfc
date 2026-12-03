import clsx from "clsx";
import type { ReactNode } from "react";
import { SplitReveal, FadeIn } from "./motion";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10", className)}>{children}</div>;
}

export function Eyebrow({ children, className, index }: { children: ReactNode; className?: string; index?: string }) {
  return (
    <p className={clsx("eyebrow flex items-center gap-3", className)}>
      {index && <span className="text-yellow">{index}</span>}
      <span className="h-px w-8 bg-current opacity-40" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  index,
  title,
  lead,
  className,
  size = "lg",
  as = "h2",
}: {
  eyebrow?: string;
  index?: string;
  title: string;
  lead?: ReactNode;
  className?: string;
  size?: "md" | "lg";
  as?: "h1" | "h2";
}) {
  return (
    <div className={clsx("max-w-5xl", className)}>
      {eyebrow && (
        <FadeIn y={12}>
          <Eyebrow index={index} className="mb-6 opacity-80">
            {eyebrow}
          </Eyebrow>
        </FadeIn>
      )}
      <SplitReveal as={as} text={title} className={clsx("display", size === "lg" ? "text-[length:var(--text-display-lg)]" : "text-[length:var(--text-display-md)]")} />
      {lead && (
        <FadeIn delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed opacity-75">
          {lead}
        </FadeIn>
      )}
    </div>
  );
}

/** Designed empty state: never fake data, just say what will appear here. */
export function EmptyState({ title, body, action, tone = "dark", className }: { title: string; body?: ReactNode; action?: ReactNode; tone?: "dark" | "light"; className?: string }) {
  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-[var(--radius-card)] border border-dashed px-6 py-12 text-center sm:px-10",
        tone === "dark" ? "border-white/15 bg-white/[0.02]" : "border-weave/20 bg-weave/[0.02]",
        className,
      )}
    >
      <div className={clsx("tibeb-field pointer-events-none absolute inset-0", tone === "dark" ? "text-white/[0.03]" : "text-weave/[0.04]")} aria-hidden />
      <p className="display relative text-3xl sm:text-4xl">{title}</p>
      {body && <div className="relative mx-auto mt-3 max-w-lg text-sm leading-relaxed opacity-70">{body}</div>}
      {action && <div className="relative mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function Badge({ children, color, className }: { children: ReactNode; color?: string; className?: string }) {
  return (
    <span
      className={clsx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.12em]", className)}
      style={color ? { borderColor: color, color } : undefined}
    >
      {children}
    </span>
  );
}

export function PageHero({ eyebrow, title, lead, children, ethiopic }: { eyebrow: string; title: string; lead?: ReactNode; children?: ReactNode; ethiopic?: string }) {
  return (
    <section className="grain relative overflow-hidden pb-16 pt-36 sm:pb-24 sm:pt-44">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-sky/20 blur-[140px]" aria-hidden />
      <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-green/10 blur-[120px]" aria-hidden />
      <Container className="relative z-[2]">
        <FadeIn y={12}>
          <Eyebrow className="mb-8 text-chalk/70">{eyebrow}</Eyebrow>
        </FadeIn>
        <SplitReveal as="h1" text={title} immediate delay={0.1} className="display max-w-[16ch] text-[length:var(--text-display-lg)] text-chalk" />
        {ethiopic && (
          <FadeIn delay={0.4} className="ethiopic mt-4 text-2xl text-yellow/80">
            {ethiopic}
          </FadeIn>
        )}
        {lead && (
          <FadeIn delay={0.35} className="mt-8 max-w-2xl text-lg leading-relaxed text-chalk/70">
            {lead}
          </FadeIn>
        )}
        {children}
      </Container>
    </section>
  );
}
