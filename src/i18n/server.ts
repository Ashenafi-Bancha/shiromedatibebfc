import { cookies } from "next/headers";
import { LANG_COOKIE, makeT, type Lang } from "./index";

export async function getLang(): Promise<Lang> {
  return (await cookies()).get(LANG_COOKIE)?.value === "am" ? "am" : "en";
}

export async function getT() {
  const lang = await getLang();
  return { lang, t: makeT(lang) };
}
