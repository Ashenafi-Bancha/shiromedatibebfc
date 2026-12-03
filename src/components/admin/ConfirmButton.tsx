"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

/** Submit button that asks for confirmation first (deletes, rejections, reissues). */
export function ConfirmButton({ children, message, className, name, value }: { children: ReactNode; message: string; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? "Working…" : children}
    </button>
  );
}

export function PendingButton({ children, className, name, value }: { children: ReactNode; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={className}>
      {pending ? "Working…" : children}
    </button>
  );
}
