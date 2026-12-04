export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const NAV = [
  { href: "/about", label: "Club" },
  { href: "/teams", label: "Teams" },
  { href: "/players", label: "Players" },
  { href: "/success-stories", label: "Success Stories" },
  { href: "/matches", label: "Match Centre" },
  { href: "/news", label: "News" },
  { href: "/media", label: "Media" },
] as const;

export const NAV_SECONDARY = [
  { href: "/staff", label: "Staff" },
  { href: "/sponsorship", label: "Sponsorship" },
  { href: "/support", label: "Support the Club" },
  { href: "/supporters", label: "Supporters" },
  { href: "/contact", label: "Contact" },
] as const;

export const EASE = [0.22, 1, 0.36, 1] as const;

export function formatDate(d: Date | string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }, lang: "en" | "am" = "en") {
  if (!d) return "";
  return new Intl.DateTimeFormat(lang === "am" ? "am-ET" : "en-GB", { timeZone: "Africa/Addis_Ababa", ...opts }).format(new Date(d));
}

export function formatTime(d: Date | string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", hour: "2-digit", minute: "2-digit" }).format(new Date(d));
}

export const birr = (n: number) => `${new Intl.NumberFormat("en-US").format(n)} ETB`;

export const POSITION_LABEL: Record<string, string> = {
  GOALKEEPER: "Goalkeeper",
  DEFENDER: "Defender",
  MIDFIELDER: "Midfielder",
  FORWARD: "Forward",
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Club motto (editable in Admin → Settings; these are the fallbacks). */
export const MOTTO_AM = "በጥሩ ባህሪ የታነጸ፣ ፈጣሪውን የሚፈራ፣ ቤተሰቡን የሚያከብር ጥበበኛ ኢትዮጵያዊ ትውልድ እናፈራለን።";
export const MOTTO_EN = "We raise a wise Ethiopian generation, shaped by good character, reverent before its Creator and devoted to its family.";
