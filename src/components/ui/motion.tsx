"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image, { type ImageProps } from "next/image";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform, animate } from "framer-motion";
import clsx from "clsx";
import { EASE } from "@/lib/site";

/** Split-text reveal: each word rises out of a mask, staggered. Text stays readable to screen readers. */
export function SplitReveal({
  text,
  as: Tag = "h2" as "h1" | "h2" | "h3" | "p" | "span",
  className,
  delay = 0,
  stagger = 0.06,
  immediate = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const show = immediate || inView;
  const words = text.split(" ");
  return (
    <Tag ref={ref as React.RefObject<HTMLHeadingElement>} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-top">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "110%", rotate: 4 }}
            animate={show ? { y: "0%", rotate: 0 } : undefined}
            transition={{ duration: 1.1, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Fade + lift on scroll. */
export function FadeIn({ children, className, delay = 0, y = 28, as = "div" }: { children: ReactNode; className?: string; delay?: number; y?: number; as?: "div" | "li" | "section" | "article" | "p" }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

/** Image that reveals with a clip-path wipe and settles from a slight zoom. Hover zoom included. */
export function RevealImage({
  className,
  imgClassName,
  direction = "up",
  parallax = 0,
  ...img
}: ImageProps & { className?: string; imgClassName?: string; direction?: "up" | "left" | "right"; parallax?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-parallax}%`, `${parallax}%`]);
  const from = direction === "up" ? "inset(100% 0 0 0)" : direction === "left" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
  return (
    <motion.div
      ref={ref}
      className={clsx("group relative overflow-hidden", className)}
      initial={{ clipPath: from }}
      whileInView={{ clipPath: "inset(0 0 0 0)" }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.3, ease: EASE }}
    >
      <motion.div className="absolute inset-[-8%]" style={parallax ? { y } : undefined}>
        <motion.div
          className="relative h-full w-full"
          initial={{ scale: 1.25 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease: EASE }}
        >
          <Image {...img} alt={img.alt} fill className={clsx("object-cover transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-[1.05]", imgClassName)} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Animated counter. */
export function Counter({ to, suffix = "", className, duration = 2, grouping = true }: { to: number; suffix?: string; className?: string; duration?: number; grouping?: boolean }) {
  const fmt = (n: number) => (grouping ? n.toLocaleString("en-US") : String(n));
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration, ease: EASE, onUpdate: (v) => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, duration]);
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">
        {fmt(to)}
        {suffix}
      </span>
      <span aria-hidden>
        {fmt(val)}
        {suffix}
      </span>
    </span>
  );
}

/** Infinite marquee (CSS animation; pauses on hover). */
export function Marquee({ children, reverse, className, duration }: { children: ReactNode; reverse?: boolean; className?: string; duration?: number }) {
  return (
    <div className={clsx("group flex overflow-hidden", className)}>
      <div className={clsx("flex w-max shrink-0 group-hover:[animation-play-state:paused]", reverse ? "animate-marquee-rev" : "animate-marquee")} style={duration ? { animationDuration: `${duration}s` } : undefined}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}

/** 3D perspective tilt card with a moving glare. */
export function TiltCard({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const srx = useSpring(rx, { stiffness: 160, damping: 18 });
  const sry = useSpring(ry, { stiffness: 160, damping: 18 });
  const glare = useTransform([gx, gy], ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.22), transparent 55%)`);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current!.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set(-(py - 0.5) * max * 2);
    gx.set(px * 100);
    gy.set(py * 100);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };
  return (
    <div className="[perspective:1100px]">
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
        className={clsx("relative will-change-transform", className)}
      >
        {children}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] mix-blend-overlay" style={{ background: glare }} />
      </motion.div>
    </div>
  );
}

/** Scroll-linked vertical parallax for any element. */
export function Parallax({ children, speed = 10, className }: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [speed * 4, -speed * 4]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}
