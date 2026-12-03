import "server-only";
import QRCode from "qrcode";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { readUpload } from "./storage";
import { SITE_URL, formatDate } from "@/lib/site";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type CardInput = {
  fullName: string;
  memberNumber: string;
  verifyToken: string;
  levelName: string;
  levelColor: string;
  status: string;
  approvedAt: Date | null;
  expiresAt: Date | null;
  photoKey: string | null;
};

export const verifyUrl = (token: string) => `${SITE_URL}/verify/${token}`;

/** Digital membership card as a self-contained SVG (photo, crest and QR embedded). 1012×638 ≈ ID-1 ratio. */
export async function cardSvg(m: CardInput) {
  const qr = await QRCode.toString(verifyUrl(m.verifyToken), { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#080B09", light: "#FFFFFF" } });
  const qrInner = qr.replace(/^.*?<svg[^>]*>/s, "").replace(/<\/svg>\s*$/s, "");
  const qrSize = Number(qr.match(/viewBox="0 0 (\d+)/)?.[1] ?? 33);

  const crest = (await readFile(path.join(process.cwd(), "public/images/crest.png"))).toString("base64");
  let photo = "";
  if (m.photoKey) {
    try {
      const f = await readUpload(m.photoKey);
      photo = `data:${f.type};base64,${f.data.toString("base64")}`;
    } catch {}
  }
  const diamonds = Array.from({ length: 22 }, (_, i) => `<path d="M${i * 46 + 23} 606 l14 14 -14 14 -14 -14z" fill="none" stroke="${i % 2 ? "#86C23A" : "#1CB6DE"}" stroke-width="4"/>`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1012" height="638" viewBox="0 0 1012 638" font-family="Arial Narrow, Arial, sans-serif">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0F1512"/><stop offset="1" stop-color="#080B09"/></linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.1" r="0.7"><stop offset="0" stop-color="#1CB6DE" stop-opacity="0.35"/><stop offset="1" stop-color="#1CB6DE" stop-opacity="0"/></radialGradient>
    <clipPath id="ph"><rect x="48" y="150" width="220" height="276" rx="10"/></clipPath>
  </defs>
  <rect width="1012" height="638" rx="32" fill="url(#bg)"/>
  <rect width="1012" height="638" rx="32" fill="url(#glow)"/>
  <rect x="0" y="0" width="1012" height="10" fill="${esc(m.levelColor)}"/>
  <image href="data:image/png;base64,${crest}" x="48" y="38" width="80" height="80"/>
  <text x="146" y="78" fill="#F4F2EA" font-size="38" font-weight="800" letter-spacing="1">SHIROMEDA TIBEB FC</text>
  <text x="146" y="108" fill="#FCEE2E" font-size="18" letter-spacing="5">OFFICIAL MEMBER</text>
  ${photo ? `<image href="${photo}" x="48" y="150" width="220" height="276" preserveAspectRatio="xMidYMid slice" clip-path="url(#ph)"/>` : `<rect x="48" y="150" width="220" height="276" rx="10" fill="#18201B"/><text x="158" y="300" text-anchor="middle" fill="#8B958E" font-size="80" font-weight="800">${esc(m.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase())}</text>`}
  <text x="300" y="190" fill="#8B958E" font-size="16" letter-spacing="4">NAME</text>
  <text x="300" y="236" fill="#F4F2EA" font-size="${m.fullName.length > 22 ? 34 : 44}" font-weight="800">${esc(m.fullName.toUpperCase())}</text>
  <text x="300" y="290" fill="#8B958E" font-size="16" letter-spacing="4">MEMBER NO.</text>
  <text x="300" y="324" fill="#F4F2EA" font-size="30" font-family="Consolas, monospace">${esc(m.memberNumber)}</text>
  <text x="300" y="372" fill="#8B958E" font-size="16" letter-spacing="4">LEVEL</text>
  <text x="300" y="404" fill="${esc(m.levelColor)}" font-size="28" font-weight="800">${esc(m.levelName.toUpperCase())}</text>
  <text x="300" y="452" fill="#8B958E" font-size="16" letter-spacing="4">MEMBER SINCE</text>
  <text x="300" y="482" fill="#F4F2EA" font-size="22">${m.approvedAt ? esc(formatDate(m.approvedAt)) : "—"}</text>
  <text x="520" y="452" fill="#8B958E" font-size="16" letter-spacing="4">VALID UNTIL</text>
  <text x="520" y="482" fill="#F4F2EA" font-size="22">${m.expiresAt ? esc(formatDate(m.expiresAt)) : "—"}</text>
  <text x="48" y="482" fill="${m.status === "ACTIVE" ? "#86C23A" : "#FF5A4E"}" font-size="22" font-weight="800" letter-spacing="3">${esc(m.status.replace("_", " "))}</text>
  <rect x="756" y="150" width="210" height="210" rx="12" fill="#FFFFFF"/>
  <svg x="771" y="165" width="180" height="180" viewBox="0 0 ${qrSize} ${qrSize}">${qrInner}</svg>
  <text x="861" y="390" text-anchor="middle" fill="#8B958E" font-size="14" letter-spacing="3">SCAN TO VERIFY</text>
  <text x="964" y="560" text-anchor="end" fill="#F4F2EA" fill-opacity="0.5" font-size="22">ሽሮሜዳ ጥበብ</text>
  ${diamonds}
</svg>`;
}
