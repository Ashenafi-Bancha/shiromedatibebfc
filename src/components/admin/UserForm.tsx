"use client";

import { useActionState, useState } from "react";
import { saveUser } from "@/server/actions/admin";
import { initialState } from "@/lib/form";
import { Checkbox, Field, FormMessage, Select, Submit } from "@/components/ui/Form";

export function UserForm({ id, v, roles, teams, managed }: { id: string | null; v: Record<string, string>; roles: { value: string; label: string }[]; teams: { id: string; name: string }[]; managed: string[] }) {
  const [state, action] = useActionState(saveUser.bind(null, id), initialState);
  const [role, setRole] = useState(v.role ?? "CONTENT_EDITOR");
  return (
    <form action={action} className="max-w-2xl space-y-5" onChange={(e) => { const t = e.target as unknown as HTMLSelectElement; if (t.name === "role") setRole(t.value); }}>
      <Field name="name" label="Full name" required defaultValue={v.name} state={state} />
      <Field name="email" label="Email" type="email" required autoComplete="off" defaultValue={v.email} state={state} />
      <Select name="role" label="Role" required options={roles} defaultValue={role} state={state} />
      {role === "TEAM_MANAGER" && (
        <fieldset className="rounded-md border border-white/10 p-4">
          <legend className="px-1 text-sm font-medium">Teams this manager can edit</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {teams.map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="teams" value={t.id} defaultChecked={managed.includes(t.id)} className="h-4 w-4 accent-[var(--color-sky)]" /> {t.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <Field name="password" label={id ? "New password" : "Initial password"} type="password" required={!id} minLength={12} autoComplete="new-password" state={state} hint={id ? "Leave empty to keep the current password. Changing it signs the user out." : "At least 12 characters. Share it privately."} />
      {id && <Checkbox name="isActive" label="Account active (unticking signs the user out and blocks sign-in)" defaultChecked={v.isActive !== "false"} />}
      <FormMessage state={state} />
      <Submit>{id ? "Save" : "Create account"}</Submit>
    </form>
  );
}
