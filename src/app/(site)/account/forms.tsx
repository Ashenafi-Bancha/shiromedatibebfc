"use client";

import { useActionState } from "react";
import { initialState } from "@/lib/form";
import { submitPayment, updateProfile } from "@/server/actions/account";
import { Checkbox, Field, FormMessage, Select, Submit } from "@/components/ui/Form";
import { PAY_METHODS } from "@/components/sections/forms";

export function PaymentForm({ fee }: { fee: number }) {
  const [state, action] = useActionState(submitPayment, initialState);
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Select name="method" label="Paid via" required state={state} placeholder="Choose…" options={PAY_METHODS} />
      <Field name="amount" type="number" inputMode="numeric" label="Amount paid (ETB)" required state={state} defaultValue={String(fee)} />
      <Field name="reference" label="Transaction reference" required state={state} className="sm:col-span-2" />
      <Field name="receipt" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" label="Receipt photo or PDF" state={state} hint="Max 5MB. Speeds up verification." className="sm:col-span-2" />
      <div className="space-y-3 sm:col-span-2">
        <FormMessage state={state} />
        <Submit>Submit payment</Submit>
      </div>
    </form>
  );
}

export function ProfileForm({ m }: { m: { phone: string; city: string; address: string; emergencyContact: string; showName: boolean } }) {
  const [state, action] = useActionState(updateProfile, initialState);
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field name="phone" type="tel" label="Phone" required state={state} defaultValue={m.phone} />
      <Field name="city" label="City / area" required state={state} defaultValue={m.city} />
      <Field name="address" label="Address" state={state} defaultValue={m.address} />
      <Field name="emergencyContact" label="Emergency contact" state={state} defaultValue={m.emergencyContact} />
      <Field name="photo" type="file" accept="image/jpeg,image/png,image/webp" label="New profile photo" state={state} />
      <Checkbox name="showName" label="Show my name on the QR verification page" defaultChecked={m.showName} />
      <FormMessage state={state} />
      <Submit tone="sky">Save profile</Submit>
    </form>
  );
}
