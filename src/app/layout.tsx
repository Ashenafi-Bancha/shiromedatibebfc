import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Instrument_Sans, JetBrains_Mono, Noto_Sans_Ethiopic } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { getLang } from "@/i18n/server";
import { LangProvider } from "@/i18n/client";
import "./globals.css";

const display = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-big-shoulders", display: "swap", adjustFontFallback: false });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap" });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], weight: ["500", "700"], variable: "--font-ethiopic", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Shiromeda Tibeb FC — Official Club Website", template: "%s · Shiromeda Tibeb FC" },
  description:
    "Official home of Shiromeda Tibeb FC, an Addis Ababa football club and academy founded in 2004 E.C. Teams from U7 to the Main Team, match centre, news, membership and sponsorship.",
  applicationName: "Shiromeda Tibeb FC",
  keywords: ["Shiromeda Tibeb FC", "ሽሮሜዳ ጥበብ", "Addis Ababa football club", "Ethiopian football academy", "Addis Ababa League"],
  openGraph: { type: "website", siteName: "Shiromeda Tibeb FC", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#080B09",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${display.variable} ${sans.variable} ${mono.variable} ${ethiopic.variable}`} suppressHydrationWarning>
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
