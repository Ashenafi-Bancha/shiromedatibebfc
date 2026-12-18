import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { isStaffRole } from "@/lib/permissions";
import { LoginForm } from "@/components/sections/LoginForm";

export const metadata: Metadata = { title: "Staff sign-in", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  const u = await getCurrentUser();
  if (u && isStaffRole(u.role)) redirect("/admin");
  return (
    <main className="admin-ui relative grid min-h-[100svh] bg-[#070a08] text-chalk lg:grid-cols-[1.15fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/images/main-team-official.webp" alt="" fill priority sizes="55vw" className="object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070a08] via-[#070a08]/40 to-[#070a08]/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#070a08]" />
        <div className="absolute bottom-12 left-12 right-12">
          <p className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-yellow/85">
            <span className="h-1.5 w-1.5 rotate-45 bg-yellow" aria-hidden /> Shiromeda · Addis Ababa
          </p>
          <p className="display mt-4 text-7xl leading-[0.9]">
            Club<br />
            <span className="text-yellow">operations</span>
          </p>
          <p className="mt-4 max-w-sm text-sm text-chalk/60">Members, payments, fixtures, news and the whole website, managed in one place.</p>
          <div className="tibeb-border mt-8 h-[12px] w-64 opacity-80" aria-hidden />
        </div>
      </div>
      <div className="admin-glow relative grid place-items-center px-5 py-16">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
              <Image src="/images/crest.webp" alt="" width={42} height={42} />
            </span>
            <span>
              <span className="display block text-xl leading-none">Shiromeda <span className="text-yellow">Tibeb</span> <span className="text-sky">FC</span></span>
              <span className="mt-1.5 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-chalk/45">Admin dashboard</span>
            </span>
          </div>
          <h1 className="display mt-10 text-5xl">Staff sign-in</h1>
          <p className="mt-2 text-sm text-chalk/55">Authorised club staff only. Sign-ins are logged.</p>
          <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,.9)]">
            <LoginForm area="admin" />
          </div>
          <Link href="/" className="mt-6 inline-block text-xs text-chalk/45 transition hover:text-chalk">← Back to the website</Link>
        </div>
      </div>
    </main>
  );
}
