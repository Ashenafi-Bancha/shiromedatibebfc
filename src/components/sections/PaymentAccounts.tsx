"use client";

import Image from "next/image";
import { useState } from "react";
import clsx from "clsx";

type Tone = "light" | "dark";
type Provider = "cbe" | "telebirr";

/** Groups digits for reading (1000 5902 07741 / 0941 284 797); the copy button always copies the raw number. */
function pretty(kind: Provider, n: string) {
  if (kind === "telebirr" && n.length === 10) return `${n.slice(0, 4)} ${n.slice(4, 7)} ${n.slice(7)}`;
  return n.replace(/(\d{4})(?=\d{4,})/g, "$1 ");
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers or contexts without the async clipboard API.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

function CopyButton({ value, label, tone }: { value: string; label: string; tone: Tone }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          setState((await copyText(value)) ? "copied" : "failed");
          window.setTimeout(() => setState("idle"), 2200);
        }}
        aria-label={`Copy ${label}`}
        className={clsx(
          "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors",
          state === "copied" ? "bg-green text-ink" : tone === "dark" ? "bg-chalk text-ink hover:bg-yellow" : "bg-ink text-chalk hover:bg-sky-deep",
        )}
      >
        {state === "copied" ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
            <path d="M5 12l5 5L20 7" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path d="M5 15V5a2 2 0 0 1 2-2h10" />
          </svg>
        )}
        {state === "copied" ? "Copied" : state === "failed" ? "Select & copy" : "Copy"}
      </button>
      <span className="sr-only" aria-live="polite">
        {state === "copied" ? `${label} copied to clipboard` : ""}
      </span>
    </>
  );
}

const STEPS: Record<Provider, { title: string; steps: React.ReactNode[] }> = {
  cbe: {
    title: "Pay with CBE",
    steps: [
      <>Open the <strong>CBE Mobile</strong> app or CBE Birr, or go to any CBE branch.</>,
      <>Choose <strong>Transfer → to a CBE account</strong> and paste the account number you copied.</>,
      <>Check the account name that appears, then enter the amount.</>,
      <>Write <strong>your full name</strong> as the reason or remark, and confirm with your PIN.</>,
      <>Take a <strong>screenshot</strong> of the confirmation, or keep the SMS with the transaction reference (it usually starts with <span className="font-mono">FT</span>). At a branch, keep the stamped deposit slip.</>,
    ],
  },
  telebirr: {
    title: "Pay with telebirr",
    steps: [
      <>Open the <strong>telebirr</strong> app, or dial <span className="font-mono">*127#</span>.</>,
      <>Choose <strong>Send Money</strong> and paste the telebirr number you copied.</>,
      <>Check the name that appears, then enter the amount.</>,
      <>Confirm with your telebirr PIN.</>,
      <>Take a <strong>screenshot</strong> of the confirmation, or keep the SMS. It contains the transaction number.</>,
    ],
  },
};

export function PaymentAccounts({
  cbe,
  telebirr,
  note,
  tone = "light",
  stacked = false,
  receipt = "below",
  amount,
}: {
  cbe?: string | null;
  telebirr?: string | null;
  note?: string | null;
  tone?: Tone;
  /** Force one column (for narrow sidebars). */
  stacked?: boolean;
  /** Where the receipt is submitted: the form below, or later from the member portal. */
  receipt?: "below" | "portal";
  amount?: string;
}) {
  const accounts = [
    cbe && { kind: "cbe" as const, logo: "/images/accounts/cbe.webp", name: "Commercial Bank of Ethiopia (CBE)", label: "Account number", value: cbe },
    telebirr && { kind: "telebirr" as const, logo: "/images/accounts/telebirr.webp", name: "telebirr", label: "Phone number", value: telebirr },
  ].filter(Boolean) as { kind: Provider; logo: string; name: string; label: string; value: string }[];
  const [tab, setTab] = useState<Provider>(accounts[0]?.kind ?? "cbe");
  if (!accounts.length) return note ? <p className="whitespace-pre-line text-sm opacity-75">{note}</p> : null;

  const dark = tone === "dark";
  const muted = dark ? "text-chalk/70" : "text-weave/70";
  const line = dark ? "border-white/12" : "border-weave/12";
  const active = accounts.find((a) => a.kind === tab) ?? accounts[0];

  return (
    <div className="space-y-8">
      {/* 1 — the accounts */}
      <div>
        <p className={clsx("eyebrow mb-4", dark ? "text-yellow" : "text-sky-deep")}>
          Step 1 · Send {amount ? <strong>{amount}</strong> : "your contribution"} to one of our accounts
        </p>
        <ul className={clsx("grid gap-4", !stacked && "sm:grid-cols-2")}>
          {accounts.map((a) => (
            <li key={a.kind} className={clsx("overflow-hidden rounded-[var(--radius-card)] border", line, dark ? "bg-white/[0.04]" : "bg-chalk")}>
              <div className="grid h-28 place-items-center bg-white px-6">
                <Image src={a.logo} alt={`${a.name} logo`} width={220} height={110} className="max-h-20 w-auto object-contain" />
              </div>
              <div className="p-5">
                <p className={clsx("text-sm", muted)}>
                  {a.name} · {a.label}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="select-all font-mono text-2xl font-semibold tracking-wide sm:text-[1.65rem]" aria-label={`${a.label} ${a.value.split("").join(" ")}`}>
                    {pretty(a.kind, a.value)}
                  </p>
                  <CopyButton value={a.value} label={`${a.name} ${a.label}`} tone={tone} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        {note && <p className={clsx("mt-4 whitespace-pre-line text-sm", muted)}>{note}</p>}
      </div>

      {/* 2 — how to transfer */}
      <div>
        <p className={clsx("eyebrow mb-4", dark ? "text-yellow" : "text-sky-deep")}>Step 2 · How to transfer</p>
        {accounts.length > 1 && (
          <div role="tablist" aria-label="Payment method" className={clsx("mb-4 inline-flex rounded-full border p-1", line)}>
            {accounts.map((a) => (
              <button
                key={a.kind}
                type="button"
                role="tab"
                aria-selected={tab === a.kind}
                aria-controls={`pay-steps-${a.kind}`}
                onClick={() => setTab(a.kind)}
                className={clsx(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  tab === a.kind ? (dark ? "bg-chalk text-ink" : "bg-ink text-chalk") : muted,
                )}
              >
                {STEPS[a.kind].title}
              </button>
            ))}
          </div>
        )}
        <ol id={`pay-steps-${active.kind}`} role="tabpanel" className={clsx("divide-y rounded-[var(--radius-card)] border", line, dark ? "divide-white/10" : "divide-weave/10")}>
          {STEPS[active.kind].steps.map((s, i) => (
            <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-2 px-4 py-3 text-[15px] leading-relaxed">
              <span className={clsx("font-mono text-sm", dark ? "text-sky" : "text-sky-deep")}>{String(i + 1).padStart(2, "0")}</span>
              <span className={dark ? "text-chalk/85" : "text-weave/85"}>{s}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* 3 — send the receipt */}
      <div className={clsx("rounded-[var(--radius-card)] p-5", dark ? "bg-yellow/10 ring-1 ring-yellow/30" : "bg-yellow/25 ring-1 ring-yellow-deep/30")}>
        <p className={clsx("eyebrow", dark ? "text-yellow" : "text-ink")}>Step 3 · Send us your receipt</p>
        <p className={clsx("mt-2 text-[15px] leading-relaxed", dark ? "text-chalk/85" : "text-weave/85")}>
          {receipt === "portal" ? (
            <>After you register, sign in to your member portal and choose <strong>Pay your contribution</strong>. </>
          ) : (
            <>Fill in the form {stacked ? "below" : "on this page"}: </>
          )}
          choose how you paid, enter the amount and the <strong>transaction reference</strong>, and upload the <strong>screenshot or photo of your receipt</strong>. Club finance staff check it against the account and confirm your payment.
        </p>
      </div>
    </div>
  );
}
