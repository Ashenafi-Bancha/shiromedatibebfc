import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { isStaffRole } from "@/lib/permissions";
import { LoginForm } from "@/components/sections/LoginForm";

export const metadata: Metadata = { title: "Staff sign-in", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  const u = await getCurrentUser();
  if (u && isStaffRole(u.role)) redirect("/admin");
  return (
    <main className="grid min-h-[100svh] bg-ink text-chalk lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/images/main-team-official.webp" alt="" fill priority sizes="50vw" className="object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink to-transparent" />
        <p className="display absolute bottom-10 left-10 text-6xl">Club<br />operations</p>
      </div>
      <div className="grid place-items-center px-5 py-16">
        <div className="w-full max-w-sm">
          <Image src="/images/crest.webp" alt="Shiromeda Tibeb FC" width={56} height={56} />
          <h1 className="display mt-6 text-5xl">Staff sign-in</h1>
          <p className="mt-2 text-sm text-chalk/60">Authorised club staff only. Sign-ins are logged.</p>
          <div className="mt-8"><LoginForm area="admin" /></div>
        </div>
      </div>
    </main>
  );
}
