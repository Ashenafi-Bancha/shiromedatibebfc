import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getLevels, getSettings } from "@/server/queries";
import { getCurrentUser } from "@/server/auth";
import { Container, PageHero } from "@/components/ui/primitives";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Register as a member", alternates: { canonical: "/membership/register" } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  if (await getCurrentUser()) redirect("/account");
  const [{ level }, levels, s] = await Promise.all([searchParams, getLevels(), getSettings()]);
  const preselect = levels.find((l) => l.slug === level)?.id;
  return (
    <>
      <PageHero eyebrow="Membership registration" title="Become a member" lead="It takes about three minutes. After registering, you'll see the contribution amount and payment instructions in your member portal." />
      <section className="surface-light py-16 sm:py-24">
        <Container className="max-w-4xl">
          <RegisterForm levels={levels.map((l) => ({ id: l.id, name: l.name, fee: l.fee, color: l.color, months: l.durationMonths }))} preselect={preselect} instructions={s?.paymentInstructions ?? ""} cbe={s?.cbeAccount ?? ""} telebirr={s?.telebirrNumber ?? ""} />
        </Container>
      </section>
    </>
  );
}
