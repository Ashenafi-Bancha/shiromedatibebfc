import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container, PageHero } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Verify a membership", robots: { index: false } };

async function go(fd: FormData) {
  "use server";
  const raw = String(fd.get("code") ?? "").trim();
  // Accept a full verification link or the bare token
  const token = raw.split("/").pop()?.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  if (token) redirect(`/verify/${token}`);
}

export default function VerifyIndex() {
  return (
    <>
      <PageHero eyebrow="Member verification" title="Verify a member ID" lead="Scan the QR code on a member's digital ID with your phone camera, or paste the verification link below." />
      <section className="surface-light py-16">
        <Container className="max-w-2xl">
          <form action={go} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="code" className="sr-only">Verification link or code</label>
            <input id="code" name="code" required className="field" placeholder="Paste verification link or code" />
            <button className="rounded-full bg-weave px-7 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-chalk hover:bg-sky hover:text-ink">Verify</button>
          </form>
          <p className="mt-4 text-sm text-weave/60">Member numbers alone can&apos;t be looked up. This protects members from enumeration.</p>
        </Container>
      </section>
    </>
  );
}
