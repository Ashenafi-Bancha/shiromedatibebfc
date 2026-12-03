"use client";

import { useActionState } from "react";
import { initialState } from "@/lib/form";
import { submitContact, submitDonation, submitInquiry } from "@/server/actions/public";
import { Checkbox, Field, FormMessage, Honeypot, Select, Submit, SuccessPanel, TextArea } from "@/components/ui/Form";

const PAY_METHODS = [
  { value: "bank", label: "CBE (transfer or branch deposit)" },
  { value: "telebirr", label: "Telebirr" },
  { value: "cbe-birr", label: "CBE Birr" },
  { value: "cash", label: "Cash to club official (with receipt)" },
  { value: "other", label: "Other" },
];
export { PAY_METHODS };

export function ContactForm({ topic }: { topic?: string }) {
  const [state, action] = useActionState(submitContact, initialState);
  if (state.ok) return <SuccessPanel title="Message sent">{state.message}</SuccessPanel>;
  return (
    <form action={action} className="relative grid gap-5 sm:grid-cols-2" noValidate>
      <Honeypot />
      <Field name="name" label="Your name" required state={state} autoComplete="name" />
      <Field name="email" type="email" label="Email" required state={state} autoComplete="email" />
      <Field name="phone" type="tel" label="Phone" state={state} autoComplete="tel" />
      <Select
        name="category"
        label="Topic"
        required
        state={state}
        defaultValue={topic}
        options={[
          { value: "general", label: "General enquiry" },
          { value: "player-registration", label: "Player registration / trials" },
          { value: "alumni", label: "Former player / success story" },
          { value: "media", label: "Media & press" },
          { value: "volunteering", label: "Volunteering" },
          { value: "other", label: "Other" },
        ]}
      />
      <Field name="subject" label="Subject" required state={state} className="sm:col-span-2" />
      <TextArea name="message" label="Message" required state={state} className="sm:col-span-2" rows={6} />
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormMessage state={state} />
        <Submit tone="dark" className="self-start">Send message</Submit>
      </div>
    </form>
  );
}

export function InquiryForm({ packages, defaultPackage }: { packages: { id: string; name: string }[]; defaultPackage?: string }) {
  const [state, action] = useActionState(submitInquiry, initialState);
  if (state.ok) return <SuccessPanel title="Inquiry received">{state.message}</SuccessPanel>;
  return (
    <form action={action} className="relative grid gap-5 sm:grid-cols-2" noValidate>
      <Honeypot />
      <Field name="organization" label="Organisation / company" required state={state} autoComplete="organization" />
      <Select
        name="orgType"
        label="Organisation type"
        required
        state={state}
        placeholder="Choose…"
        options={[
          { value: "company", label: "Company" },
          { value: "business", label: "Local business" },
          { value: "institution", label: "Institution" },
          { value: "ngo", label: "NGO / community organisation" },
          { value: "individual", label: "Individual sponsor" },
          { value: "other", label: "Other" },
        ]}
      />
      <Field name="contactPerson" label="Contact person" required state={state} autoComplete="name" />
      <Field name="email" type="email" label="Email" required state={state} autoComplete="email" />
      <Field name="phone" type="tel" label="Phone" required state={state} autoComplete="tel" />
      <Select
        name="preferredContact"
        label="Preferred contact method"
        required
        state={state}
        options={[
          { value: "email", label: "Email" },
          { value: "phone", label: "Phone call" },
          { value: "whatsapp", label: "WhatsApp" },
          { value: "telegram", label: "Telegram" },
        ]}
      />
      <Select name="packageId" label="Interested in" state={state} defaultValue={defaultPackage} placeholder="Not sure yet" options={packages.map((p) => ({ value: p.id, label: p.name }))} />
      <Field name="website" type="url" label="Website" state={state} placeholder="https://" />
      <Field name="proposedSupport" label="Proposed contribution or support" state={state} className="sm:col-span-2" hint="Money, equipment, services, venue, transport… anything helps us plan." />
      <TextArea name="message" label="Message" required state={state} className="sm:col-span-2" />
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormMessage state={state} />
        <Submit className="self-start">Become a partner</Submit>
      </div>
    </form>
  );
}

export function DonationForm({ campaignId }: { campaignId?: string }) {
  const [state, action] = useActionState(submitDonation, initialState);
  if (state.ok) return <SuccessPanel title="Thank you">{state.message}</SuccessPanel>;
  return (
    <form action={action} className="relative grid gap-5 sm:grid-cols-2" noValidate>
      <Honeypot />
      {campaignId && <input type="hidden" name="campaignId" value={campaignId} />}
      <Field name="amount" type="number" inputMode="numeric" min={10} step={1} label="Amount (ETB)" required state={state} />
      <Select name="method" label="Paid via" required state={state} placeholder="Choose…" options={PAY_METHODS} />
      <Field name="reference" label="Transaction reference" required state={state} hint="The reference number on your bank slip or SMS." className="sm:col-span-2" />
      <Field name="donorName" label="Your name" state={state} autoComplete="name" />
      <div className="self-end pb-3">
        <Checkbox name="anonymous" label="Give anonymously (your name won't be shown publicly)" state={state} />
      </div>
      <Field name="phone" type="tel" label="Phone" state={state} autoComplete="tel" />
      <Field name="email" type="email" label="Email" state={state} autoComplete="email" />
      <Field name="receipt" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" label="Receipt (photo or PDF)" state={state} hint="Max 5MB. Only club finance staff can see it." className="sm:col-span-2" />
      <TextArea name="message" label="Message to the club" state={state} rows={3} className="sm:col-span-2" />
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormMessage state={state} />
        <Submit className="self-start">Submit contribution</Submit>
      </div>
    </form>
  );
}
