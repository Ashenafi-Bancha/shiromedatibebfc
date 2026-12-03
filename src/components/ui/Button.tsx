"use client";

import Link from "next/link";
import { useRef, type ComponentProps, type ReactNode } from "react";
import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";

type Variant = "yellow" | "outline" | "ghost" | "sky" | "dark";

const base =
  "group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] transition-[color,background-color,border-color,transform] duration-500 ease-[var(--ease-out)] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, { cls: string; fill: string; hoverText: string }> = {
  yellow: { cls: "bg-yellow text-ink", fill: "bg-chalk", hoverText: "group-hover:text-ink" },
  sky: { cls: "bg-sky text-ink", fill: "bg-chalk", hoverText: "group-hover:text-ink" },
  outline: { cls: "border border-current text-current", fill: "bg-yellow", hoverText: "group-hover:text-ink" },
  ghost: { cls: "text-current", fill: "bg-current/10", hoverText: "" },
  dark: { cls: "bg-ink text-chalk", fill: "bg-sky", hoverText: "group-hover:text-ink" },
};

function Inner({ children, variant, arrow }: { children: ReactNode; variant: Variant; arrow?: boolean }) {
  const v = variants[variant];
  return (
    <>
      {/* fill wipe */}
      <span
        aria-hidden
        className={clsx(
          "absolute inset-0 translate-y-[101%] rounded-full transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-y-0 group-focus-visible:translate-y-0",
          v.fill,
        )}
      />
      {/* shine */}
      <span
        aria-hidden
        className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/40 opacity-0 transition-all duration-700 ease-[var(--ease-out)] group-hover:left-[120%] group-hover:opacity-100"
      />
      <span className={clsx("relative z-10 inline-flex items-center gap-2 transition-colors duration-300", v.hoverText)}>
        {children}
        {arrow && (
          <ArrowUpRight
            aria-hidden
            className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-out)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        )}
      </span>
    </>
  );
}

/** Magnetic wrapper: pulls the element toward the pointer (fine pointers only). */
export function Magnetic({ children, strength = 0.3, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "translate3d(0,0,0)";
  };
  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={clsx("inline-block transition-transform duration-500 ease-[var(--ease-out)] motion-reduce:transform-none", className)}
    >
      {children}
    </span>
  );
}

type LinkBtnProps = { href: string; variant?: Variant; arrow?: boolean; magnetic?: boolean; className?: string; children: ReactNode } & Omit<
  ComponentProps<typeof Link>,
  "href" | "className" | "children"
>;

export function ButtonLink({ href, variant = "yellow", arrow, magnetic = true, className, children, ...rest }: LinkBtnProps) {
  const el = (
    <Link href={href} className={clsx(base, variants[variant].cls, className)} {...rest}>
      <Inner variant={variant} arrow={arrow}>
        {children}
      </Inner>
    </Link>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

type BtnProps = { variant?: Variant; arrow?: boolean; className?: string; children: ReactNode } & Omit<ComponentProps<"button">, "className" | "children">;

export function Button({ variant = "yellow", arrow, className, children, ...rest }: BtnProps) {
  return (
    <button className={clsx(base, variants[variant].cls, className)} {...rest}>
      <Inner variant={variant} arrow={arrow}>
        {children}
      </Inner>
    </button>
  );
}
