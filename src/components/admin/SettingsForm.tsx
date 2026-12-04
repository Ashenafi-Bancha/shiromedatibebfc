"use client";

import { useActionState } from "react";
import { saveSettings } from "@/server/actions/admin";
import { initialState } from "@/lib/form";
import { Checkbox, Field, FormMessage, Submit, TextArea } from "@/components/ui/Form";

export function SettingsForm({ v }: { v: Record<string, string> }) {
  const [state, action] = useActionState(saveSettings, initialState);
  const s = state.values ? { ...v, ...state.values } : v;
  const section = "rounded-md border border-white/10 bg-ink p-5 grid gap-5 md:grid-cols-2";
  const h = "eyebrow text-chalk/60 md:col-span-2";
  return (
    <form action={action} className="max-w-4xl space-y-6">
      <fieldset className={section}>
        <legend className="sr-only">Identity</legend>
        <p className={h}>Identity</p>
        <Field name="clubName" label="Club name" required defaultValue={s.clubName} state={state} />
        <Field name="clubNameAmharic" label="Club name (Amharic)" defaultValue={s.clubNameAmharic} state={state} />
        <Field name="foundedLabel" label="Founded (as shown)" required defaultValue={s.foundedLabel} state={state} hint="e.g. 2004 E.C." />
        <div className="space-y-3">
          <Field name="supporterCount" label="Supporter count" type="number" min={0} defaultValue={s.supporterCount} state={state} />
          <Checkbox name="supporterCountConfirmed" label="Figure confirmed by the club (clears the dashboard reminder). Leave the count empty to hide it on the site." defaultChecked={s.supporterCountConfirmed === "true" || s.supporterCountConfirmed === "on"} />
        </div>
        <TextArea name="mottoAmharic" label="Motto (Amharic)" defaultValue={s.mottoAmharic} state={state} rows={2} className="md:col-span-2" />
        <TextArea name="motto" label="Motto (English)" defaultValue={s.motto} state={state} rows={2} className="md:col-span-2" />
      </fieldset>
      <fieldset className={section}>
        <legend className="sr-only">Homepage & about</legend>
        <p className={h}>Homepage & about</p>
        <Field name="heroHeadline" label="Hero headline" required defaultValue={s.heroHeadline} state={state} className="md:col-span-2" />
        <TextArea name="heroIntro" label="Hero introduction" defaultValue={s.heroIntro} state={state} rows={3} className="md:col-span-2" />
        <TextArea name="introText" label="Club introduction" defaultValue={s.introText} state={state} className="md:col-span-2" />
        <TextArea name="history" label="History" defaultValue={s.history} state={state} rows={8} className="md:col-span-2" />
        <TextArea name="mission" label="Mission" defaultValue={s.mission} state={state} rows={3} />
        <TextArea name="vision" label="Vision" defaultValue={s.vision} state={state} rows={3} />
        <TextArea name="coreValues" label="Core values" defaultValue={s.coreValues} state={state} hint="One per line" />
        <TextArea name="objectives" label="Objectives" defaultValue={s.objectives} state={state} hint="One per line" />
        <TextArea name="philosophy" label="Development philosophy" defaultValue={s.philosophy} state={state} className="md:col-span-2" />
        <TextArea name="communityImpact" label="Community impact" defaultValue={s.communityImpact} state={state} />
        <TextArea name="ambitions" label="Future ambitions" defaultValue={s.ambitions} state={state} />
      </fieldset>
      <fieldset className={section}>
        <legend className="sr-only">Amharic texts</legend>
        <p className={h}>Amharic texts · አማርኛ</p>
        <p className="-mt-2 text-sm text-chalk/55 md:col-span-2">Shown when a visitor switches the website to አማርኛ. Leave a box empty to show the English text instead.</p>
        <Field name="heroHeadlineAm" label="Hero headline (Amharic)" defaultValue={s.heroHeadlineAm} state={state} className="md:col-span-2" hint="End each idea with ። to put it on its own line." />
        <TextArea name="heroIntroAm" label="Hero introduction (Amharic)" defaultValue={s.heroIntroAm} state={state} rows={3} className="md:col-span-2" />
        <TextArea name="introTextAm" label="Club introduction (Amharic)" defaultValue={s.introTextAm} state={state} className="md:col-span-2" />
        <TextArea name="historyAm" label="History (Amharic)" defaultValue={s.historyAm} state={state} rows={6} className="md:col-span-2" />
        <TextArea name="missionAm" label="Mission (Amharic)" defaultValue={s.missionAm} state={state} rows={3} />
        <TextArea name="visionAm" label="Vision (Amharic)" defaultValue={s.visionAm} state={state} rows={3} />
        <TextArea name="coreValuesAm" label="Core values (Amharic)" defaultValue={s.coreValuesAm} state={state} hint="One per line" />
        <TextArea name="objectivesAm" label="Objectives (Amharic)" defaultValue={s.objectivesAm} state={state} hint="One per line" />
        <TextArea name="philosophyAm" label="Development philosophy (Amharic)" defaultValue={s.philosophyAm} state={state} className="md:col-span-2" />
        <TextArea name="communityImpactAm" label="Community impact (Amharic)" defaultValue={s.communityImpactAm} state={state} />
        <TextArea name="ambitionsAm" label="Future ambitions (Amharic)" defaultValue={s.ambitionsAm} state={state} />
        <TextArea name="paymentInstructionsAm" label="Extra payment note (Amharic)" defaultValue={s.paymentInstructionsAm} state={state} rows={3} className="md:col-span-2" />
      </fieldset>
      <fieldset className={section}>
        <legend className="sr-only">Contact & social</legend>
        <p className={h}>Contact & social</p>
        <Field name="email" label="Email" type="email" defaultValue={s.email} state={state} />
        <Field name="phone" label="Phone" defaultValue={s.phone} state={state} />
        <Field name="address" label="Address" defaultValue={s.address} state={state} className="md:col-span-2" />
        {(["facebook", "instagram", "tiktok", "youtube", "telegram", "x"] as const).map((k) => (
          <Field key={k} name={k} label={k === "x" ? "X (Twitter)" : k[0].toUpperCase() + k.slice(1)} type="url" placeholder="https://" defaultValue={s[k]} state={state} />
        ))}
      </fieldset>
      <fieldset className={section}>
        <legend className="sr-only">Payments & SEO</legend>
        <p className={h}>Payments & SEO</p>
        <Field name="cbeAccount" label="CBE account number" inputMode="numeric" defaultValue={s.cbeAccount} state={state} hint="Shown with the CBE logo and a copy button. Leave empty to hide." />
        <Field name="telebirrNumber" label="telebirr number" inputMode="tel" defaultValue={s.telebirrNumber} state={state} hint="Shown with the telebirr logo and a copy button. Leave empty to hide." />
        <TextArea name="paymentInstructions" label="Extra payment note (membership & donations)" defaultValue={s.paymentInstructions} state={state} rows={3} className="md:col-span-2" hint="Short note shown under the account cards, e.g. what to write as the transfer reason." />
        <Field name="seoTitle" label="Default SEO title" maxLength={70} defaultValue={s.seoTitle} state={state} />
        <Field name="seoDescription" label="Default SEO description" maxLength={170} defaultValue={s.seoDescription} state={state} />
      </fieldset>
      <FormMessage state={state} />
      <div className="sticky bottom-0 border-t border-white/10 bg-[#0b100d]/90 py-4 backdrop-blur"><Submit>Save settings</Submit></div>
    </form>
  );
}
