import type { ZodError } from "zod";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Echo of submitted values so fields keep their content after an error. */
  values?: Record<string, string>;
  redirect?: string;
};

export const initialState: FormState = {};

export function fromZod(err: ZodError, values?: Record<string, string>): FormState {
  const errors: Record<string, string> = {};
  for (const i of err.issues) {
    const k = String(i.path[0] ?? "form");
    if (!errors[k]) errors[k] = i.message;
  }
  return { ok: false, message: "Please check the highlighted fields.", errors, values };
}

/** Plain string values of a FormData (files and secrets excluded) for re-filling forms. */
export function echo(fd: FormData, omit: string[] = ["password", "confirm"]) {
  const out: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && !omit.includes(k) && !k.startsWith("$")) out[k] = v;
  });
  return out;
}
