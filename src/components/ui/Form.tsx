"use client";

import { useFormStatus } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import clsx from "clsx";
import type { ReactNode } from "react";
import type { FormState } from "@/lib/form";
import { EASE } from "@/lib/site";

type Common = { name: string; label: string; state?: FormState; hint?: ReactNode; required?: boolean; className?: string };

function Label({ name, label, required }: { name: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={name} className="mb-2 block text-sm font-medium">
      {label}
      {required ? <span className="text-danger"> *</span> : <span className="opacity-50"> (optional)</span>}
    </label>
  );
}

function Err({ name, state }: { name: string; state?: FormState }) {
  const e = state?.errors?.[name];
  return (
    <AnimatePresence>
      {e && (
        <motion.p id={`${name}-error`} role="alert" className="mt-1.5 text-sm text-danger" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
          {e}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function Field({ name, label, state, hint, required, className, type = "text", defaultValue, ...rest }: Common & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">) {
  const invalid = !!state?.errors?.[name];
  return (
    <div className={className}>
      <Label name={name} label={label} required={required} />
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={type === "file" || type === "password" ? undefined : (state?.values?.[name] ?? defaultValue)}
        aria-invalid={invalid || undefined}
        aria-describedby={clsx(invalid && `${name}-error`, hint && `${name}-hint`) || undefined}
        className={clsx("field", type === "file" && "file:mr-4 file:rounded-full file:border-0 file:bg-sky file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink")}
        {...rest}
      />
      {hint && <p id={`${name}-hint`} className="mt-1.5 text-xs opacity-60">{hint}</p>}
      <Err name={name} state={state} />
    </div>
  );
}

export function TextArea({ name, label, state, hint, required, className, defaultValue, rows = 5, ...rest }: Common & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  const invalid = !!state?.errors?.[name];
  return (
    <div className={className}>
      <Label name={name} label={label} required={required} />
      <textarea id={name} name={name} rows={rows} required={required} defaultValue={state?.values?.[name] ?? defaultValue} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${name}-error` : undefined} className="field resize-y" {...rest} />
      {hint && <p className="mt-1.5 text-xs opacity-60">{hint}</p>}
      <Err name={name} state={state} />
    </div>
  );
}

export function Select({ name, label, state, hint, required, className, options, defaultValue, placeholder }: Common & { options: { value: string; label: string }[]; defaultValue?: string; placeholder?: string }) {
  const invalid = !!state?.errors?.[name];
  return (
    <div className={className}>
      <Label name={name} label={label} required={required} />
      <select id={name} name={name} required={required} defaultValue={state?.values?.[name] ?? defaultValue ?? ""} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${name}-error` : undefined} className="field">
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <p className="mt-1.5 text-xs opacity-60">{hint}</p>}
      <Err name={name} state={state} />
    </div>
  );
}

export function Checkbox({ name, label, state, required, defaultChecked }: { name: string; label: ReactNode; state?: FormState; required?: boolean; defaultChecked?: boolean }) {
  const invalid = !!state?.errors?.[name];
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" name={name} value="on" required={required} defaultChecked={defaultChecked ?? state?.values?.[name] === "on"} aria-invalid={invalid || undefined} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-sky)]" />
        <span>{label}</span>
      </label>
      <Err name={name} state={state} />
    </div>
  );
}

/** Honeypot: humans never see or fill it. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name="$website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function Submit({ children, className, tone = "yellow" }: { children: ReactNode; className?: string; tone?: "yellow" | "dark" | "sky" }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={clsx(
        "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] transition-colors duration-500 disabled:cursor-wait disabled:opacity-70",
        tone === "yellow" && "bg-yellow text-ink hover:bg-chalk",
        tone === "dark" && "bg-ink text-chalk hover:bg-sky hover:text-ink",
        tone === "sky" && "bg-sky text-ink hover:bg-chalk",
        className,
      )}
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {pending ? "Sending…" : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  return (
    <div aria-live="polite">
      <AnimatePresence mode="wait">
        {state.message && (
          <motion.div
            key={state.message}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className={clsx("flex items-start gap-3 rounded-[var(--radius-card)] border p-4 text-sm", state.ok ? "border-green/50 bg-green/10" : "border-danger/50 bg-danger/10")}
          >
            {state.ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green" aria-hidden /> : <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden />}
            <p>{state.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SuccessPanel({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="rounded-[var(--radius-card)] border border-green/40 bg-green/10 p-8 text-center">
      <motion.svg width="64" height="64" viewBox="0 0 64 64" className="mx-auto" aria-hidden>
        <motion.path d="M32 4 60 32 32 60 4 32Z" fill="none" stroke="#86C23A" strokeWidth="4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE }} />
        <motion.path d="M22 33l7 7 13-15" fill="none" stroke="#86C23A" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.6, ease: EASE }} />
      </motion.svg>
      <p className="display mt-4 text-4xl">{title}</p>
      {children && <div className="mx-auto mt-3 max-w-md text-sm opacity-80">{children}</div>}
    </motion.div>
  );
}
