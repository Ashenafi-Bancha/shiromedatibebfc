"use client";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="max-w-xl rounded-md border border-danger/40 bg-danger/10 p-6">
      <h1 className="display text-3xl">Something went wrong</h1>
      <p className="mt-2 text-sm text-chalk/70">The action couldn&apos;t be completed. Nothing was saved unless you saw a confirmation.{error.digest && <> Reference: <span className="font-mono">{error.digest}</span></>}</p>
      <button onClick={reset} className="mt-5 rounded-full bg-yellow px-5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink">Try again</button>
    </div>
  );
}
