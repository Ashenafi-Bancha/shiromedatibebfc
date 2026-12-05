"use client";

import { PaymentAccounts } from "@/components/sections/PaymentAccounts";
import Link from "next/link";
import { useActionState, useState } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";
import { registerMember } from "@/server/actions/account";
import { initialState } from "@/lib/form";
import { Checkbox, Field, FormMessage, Honeypot, Select, Submit, TextArea } from "@/components/ui/Form";
import { birr, EASE } from "@/lib/site";
import { useT } from "@/i18n/client";

type L = { id: string; name: string; fee: number; color: string; months: number };

export function RegisterForm({ levels, preselect, instructions, cbe, telebirr }: { levels: L[]; preselect?: string; instructions: string; cbe: string; telebirr: string }) {
  const t = useT();
  const [state, action] = useActionState(registerMember, initialState);
  const [levelId, setLevelId] = useState(state.values?.levelId ?? preselect ?? levels[0]?.id ?? "");
  const level = levels.find((l) => l.id === levelId);

  return (
    <form action={action} className="relative space-y-14" noValidate>
      <Honeypot />
      <fieldset>
        <legend className="display mb-6 text-4xl">1. {t("Membership level")}</legend>
        <div role="radiogroup" aria-label={t("Membership level")} className="grid gap-3 sm:grid-cols-2">
          {levels.map((l) => (
            <label key={l.id} className={clsx("relative flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-card)] border-2 bg-chalk p-5 transition-colors duration-300", levelId === l.id ? "border-weave" : "border-weave/10 hover:border-weave/30")}>
              <input type="radio" name="levelId" value={l.id} checked={levelId === l.id} onChange={() => setLevelId(l.id)} className="sr-only" />
              <span className="flex items-center gap-3">
                <span className="h-4 w-4 rotate-45" style={{ background: l.color }} aria-hidden />
                <span className="display text-2xl">{l.name}</span>
              </span>
              <span className="font-mono text-sm">{birr(l.fee)}</span>
              {levelId === l.id && <motion.span layoutId="lvl" className="absolute inset-0 rounded-[var(--radius-card)] ring-4 ring-sky/30" transition={{ duration: 0.5, ease: EASE }} />}
            </label>
          ))}
        </div>
        {state.errors?.levelId && <p role="alert" className="mt-2 text-sm text-danger">{t(state.errors.levelId)}</p>}
        {level && (
          <motion.div key={level.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="mt-5 rounded-[var(--radius-card)] bg-weave p-5 text-chalk">
            <p className="eyebrow text-yellow">{t("Your contribution")}</p>
            <p className="display mt-1 text-4xl">{birr(level.fee)} <span className="text-xl text-chalk/60">/ {level.months === 12 ? t("year") : t("{n} months", { n: level.months })}</span></p>
            <div className="mt-6">
              <PaymentAccounts stacked tone="dark" receipt="portal" amount={birr(level.fee)} cbe={cbe} telebirr={telebirr} note={instructions} />
            </div>
          </motion.div>
        )}
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="display mb-6 text-4xl">2. {t("Your details")}</legend>
        <Field name="fullName" label="Full name" required state={state} autoComplete="name" className="sm:col-span-2" hint="As you'd like it to appear on your member ID." />
        <Field name="phone" type="tel" label="Phone number" required state={state} autoComplete="tel" />
        <Field name="email" type="email" label="Email (used to sign in)" required state={state} autoComplete="email" />
        <Field name="city" label="City / area" required state={state} autoComplete="address-level2" />
        <Field name="address" label="Address" state={state} autoComplete="street-address" />
        <Select name="gender" label="Gender" state={state} placeholder="Prefer not to say" options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} />
        <Field name="dateOfBirth" type="date" label="Date of birth" state={state} />
        <Field name="emergencyContact" label="Emergency contact (name & phone)" state={state} className="sm:col-span-2" />
        <Field name="photo" type="file" accept="image/jpeg,image/png,image/webp" label="Profile photo for your ID" state={state} hint="A clear face photo. JPG, PNG or WebP, max 4MB. Only you and membership staff can see it." className="sm:col-span-2" />
        <TextArea name="notes" label="Anything else we should know?" rows={3} state={state} className="sm:col-span-2" />
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="display mb-6 text-4xl">3. {t("Account")}</legend>
        <Field name="password" type="password" label="Password" required state={state} autoComplete="new-password" hint="At least 10 characters, with a letter and a number." />
        <Field name="confirm" type="password" label="Confirm password" required state={state} autoComplete="new-password" />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="display mb-6 text-4xl">4. {t("Consent")}</legend>
        <Checkbox name="terms" required state={state} label="I agree to the membership terms: contributions support the club's football activities and membership is valid once verified." />
        <Checkbox name="privacy" required state={state} label="I agree that the club stores my details to manage my membership. They are never shown publicly or shared." />
        <p className="text-sm text-weave/60">
          <Link href="/privacy" target="_blank" className="link-underline font-semibold text-weave">{t("Read the full privacy policy and membership terms")}</Link>
        </p>
        <Checkbox name="showName" state={state} defaultChecked label="Show my name when someone scans my member ID QR code (otherwise only the membership number and status are shown)." />
      </fieldset>

      <div className="space-y-4">
        <FormMessage state={state} />
        <div className="flex flex-wrap items-center gap-5">
          <Submit tone="dark">Create my membership</Submit>
          <Link href="/account/login" className="link-underline text-sm">{t("Already registered? Sign in")}</Link>
        </div>
      </div>
    </form>
  );
}
