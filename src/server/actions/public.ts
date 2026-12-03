"use server";

import { z } from "zod";
import { db } from "@/server/db";
import { rateLimit } from "@/server/rate-limit";
import { notify } from "@/server/audit";
import { saveUpload, UploadError } from "@/server/storage";
import { echo, fromZod, type FormState } from "@/lib/form";

const phone = z.string().trim().min(7, "Enter a valid phone number").max(20).regex(/^[+\d][\d\s-]{6,19}$/, "Enter a valid phone number");
const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(160);
const text = (max: number, min = 1, msg = "This field is required") => z.string().trim().min(min, msg).max(max, `Keep it under ${max} characters`);
const optional = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);

const isBot = (fd: FormData) => !!fd.get("$website");
const TOO_MANY = { ok: false, message: "Too many submissions from your connection. Please wait a few minutes and try again." } satisfies FormState;

// ───────────── Contact ─────────────
const contactSchema = z.object({
  name: text(100),
  email,
  phone: optional(20),
  category: z.enum(["general", "player-registration", "alumni", "media", "volunteering", "other"]).default("general"),
  subject: text(150),
  message: text(4000, 10, "Tell us a little more (at least 10 characters)"),
});

export async function submitContact(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thank you." };
  const values = echo(fd);
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return fromZod(parsed.error, values);
  if (!(await rateLimit("contact", 5, 600))) return { ...TOO_MANY, values };
  await db.contactMessage.create({ data: parsed.data });
  await notify({ permission: "messages.manage", type: "contact", title: "New contact message", body: `Category: ${parsed.data.category}`, href: "/admin/messages" });
  return { ok: true, message: "Message received. The club will reply as soon as possible." };
}

// ───────────── Sponsorship inquiry ─────────────
const inquirySchema = z.object({
  organization: text(150),
  contactPerson: text(100),
  email,
  phone,
  orgType: z.enum(["company", "business", "institution", "ngo", "individual", "other"], { errorMap: () => ({ message: "Choose an organisation type" }) }),
  packageId: optional(40),
  proposedSupport: optional(300),
  website: z.string().trim().max(200).optional().transform((v) => v || null).refine((v) => !v || /^https?:\/\//.test(v), "Start the address with https://"),
  preferredContact: z.enum(["email", "phone", "whatsapp", "telegram"]).default("email"),
  message: text(4000, 10, "Tell us a little about your goals (at least 10 characters)"),
});

export async function submitInquiry(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thank you." };
  const values = echo(fd);
  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) return fromZod(parsed.error, values);
  if (!(await rateLimit("inquiry", 4, 900))) return { ...TOO_MANY, values };
  if (parsed.data.packageId && !(await db.sponsorshipPackage.findFirst({ where: { id: parsed.data.packageId, active: true } }))) {
    return { ok: false, errors: { packageId: "Choose a package from the list" }, values };
  }
  await db.sponsorshipInquiry.create({ data: parsed.data });
  await notify({ permission: "inquiries.manage", type: "inquiry", title: "New sponsorship inquiry", body: parsed.data.organization, href: "/admin/inquiries" });
  return { ok: true, message: "Thank you. Our partnerships team will contact you within a few working days." };
}

// ───────────── Donation ─────────────
const donationSchema = z.object({
  campaignId: optional(40),
  donorName: optional(120),
  anonymous: z.string().optional().transform((v) => v === "on"),
  email: z.string().trim().toLowerCase().max(160).optional().transform((v) => v || null).refine((v) => !v || z.string().email().safeParse(v).success, "Enter a valid email address"),
  phone: z.string().trim().max(20).optional().transform((v) => v || null),
  amount: z.coerce.number({ invalid_type_error: "Enter an amount" }).int("Use whole birr").min(10, "The minimum is 10 ETB").max(10_000_000),
  method: z.enum(["bank", "telebirr", "cbe-birr", "cash", "other"], { errorMap: () => ({ message: "Choose how you paid" }) }),
  reference: text(80, 3, "Enter the transaction reference"),
  message: optional(500),
});

export async function submitDonation(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thank you." };
  const values = echo(fd);
  const parsed = donationSchema.safeParse(values);
  if (!parsed.success) return fromZod(parsed.error, values);
  if (!parsed.data.anonymous && !parsed.data.donorName) return { ok: false, errors: { donorName: "Add your name, or choose to give anonymously" }, values };
  if (!parsed.data.email && !parsed.data.phone) return { ok: false, errors: { phone: "Give a phone number or email so we can confirm your contribution" }, values };
  if (!(await rateLimit("donation", 5, 900))) return { ...TOO_MANY, values };
  if (parsed.data.campaignId && !(await db.fundraisingCampaign.findFirst({ where: { id: parsed.data.campaignId, published: true, status: "ACTIVE" } }))) {
    return { ok: false, message: "This campaign is not accepting contributions right now.", values };
  }
  let receiptKey: string | null = null;
  const file = fd.get("receipt");
  if (file instanceof File && file.size > 0) {
    try {
      receiptKey = await saveUpload(file, { visibility: "private", folder: "receipts", allowPdf: true });
    } catch (e) {
      if (e instanceof UploadError) return { ok: false, errors: { receipt: e.message }, values };
      throw e;
    }
  }
  await db.donation.create({ data: { ...parsed.data, receiptKey, status: "SUBMITTED" } });
  await notify({ permission: "donations.verify", type: "donation", title: "New contribution to verify", href: "/admin/donations" });
  return { ok: true, message: "Thank you. Your contribution has been recorded and will appear in the campaign total once the club has verified the payment." };
}
