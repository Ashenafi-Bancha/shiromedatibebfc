import Image from "next/image";
import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="grain relative grid min-h-[100svh] place-items-center overflow-hidden bg-ink px-5 text-center text-chalk">
      <div className="tibeb-field pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
      <div className="relative">
        <Image src="/images/crest.webp" alt="Shiromeda Tibeb FC" width={72} height={72} className="mx-auto" />
        <p className="display mt-8 text-[clamp(6rem,22vw,16rem)] leading-[0.8] text-yellow">404</p>
        <h1 className="display mt-4 text-3xl sm:text-4xl">Off target.</h1>
        <p className="mx-auto mt-3 max-w-md text-chalk/65">This page doesn&apos;t exist or has moved. Head back to the pitch.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-full bg-yellow px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-chalk">Home</Link>
          <Link href="/matches" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] transition-colors hover:border-white/50">Match centre</Link>
          <Link href="/contact" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] transition-colors hover:border-white/50">Contact</Link>
        </div>
      </div>
    </main>
  );
}
