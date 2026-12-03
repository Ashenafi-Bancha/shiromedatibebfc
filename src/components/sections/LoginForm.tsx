"use client";

import { useActionState } from "react";
import { initialState } from "@/lib/form";
import { adminLogin, memberLogin } from "@/server/actions/account";
import { Field, FormMessage, Submit } from "@/components/ui/Form";

export function LoginForm({ area }: { area: "member" | "admin" }) {
  const [state, action] = useActionState(area === "admin" ? adminLogin : memberLogin, initialState);
  return (
    <form action={action} className="space-y-5" noValidate>
      <Field name="email" type="email" label="Email" required state={state} autoComplete="username" />
      <Field name="password" type="password" label="Password" required state={state} autoComplete="current-password" />
      <FormMessage state={state} />
      <Submit tone={area === "admin" ? "sky" : "yellow"} className="w-full">Sign in</Submit>
    </form>
  );
}
