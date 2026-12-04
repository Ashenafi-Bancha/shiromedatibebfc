import { AM } from "./am";

export type Lang = "en" | "am";
export const LANG_COOKIE = "stfc-lang";
export type Vars = Record<string, string | number>;
export type T = (s: string, vars?: Vars) => string;

/** English is the source text and the dictionary key; anything not yet translated falls back to English. */
export function translate(lang: Lang, s: string, vars?: Vars): string {
  let out = lang === "am" ? (AM[s] ?? s) : s;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
  return out;
}

export const makeT = (lang: Lang): T => (s, vars) => translate(lang, s, vars);

/** Club-entered content: use the Amharic version when the club has written one. */
export function pick<V extends string | string[] | null | undefined>(lang: Lang, en: V, am: V | null | undefined): V {
  if (lang !== "am" || am == null) return en;
  if (Array.isArray(am) ? am.length === 0 : !String(am).trim()) return en;
  return am as V;
}

export const dateLocale = (lang: Lang) => (lang === "am" ? "am-ET" : "en-GB");
