export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/teams", label: "Teams" },
  { href: "/players", label: "Players" },
  { href: "/success-stories", label: "Success Stories" },
  { href: "/matches", label: "Match Centre" },
  { href: "/news", label: "News" },
  { href: "/media", label: "Media" },
  { href: "/contact", label: "Contact" },
] as const;

/** True when `pathname` is this nav item's page or one of its sub-pages ("/" matches only itself). */
export const isActive = (href: string, pathname: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

export const NAV_SECONDARY = [
  { href: "/staff", label: "Staff" },
  { href: "/sponsorship", label: "Sponsorship" },
  { href: "/support", label: "Support the Club" },
  { href: "/supporters", label: "Supporters" },
] as const;

export const EASE = [0.22, 1, 0.36, 1] as const;

/** WhatsApp chat link for an Ethiopian phone number ("0941 284 797" → https://wa.me/251941284797). */
export function whatsappLink(phone: string | null | undefined) {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (/^0[79]\d{8}$/.test(digits)) return `https://wa.me/251${digits.slice(1)}`;
  if (/^251[79]\d{8}$/.test(digits)) return `https://wa.me/${digits}`;
  return null;
}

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
