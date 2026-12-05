import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui/primitives";
import { getT } from "@/i18n/server";
import { getSettings } from "@/server/queries";

export const metadata: Metadata = {
  title: "Privacy & Membership Terms",
  description: "How Shiromeda Tibeb FC collects, uses and protects personal information, and the terms of club membership.",
  alternates: { canonical: "/privacy" },
};
export const revalidate = 3600;

/*
 * TODO: confirm with client — the club must review and approve this text before launch
 * (and ideally have it checked against Ethiopia's personal data protection law).
 * Everything below describes what the platform actually does today; nothing is promised that the code does not do.
 * Amharic wording also needs a native-speaker review, like the rest of the Amharic content.
 */
type Block = { en: string; am: string };
type Section = { id: string; title: Block; items: Block[] };

const PRIVACY: Section[] = [
  {
    id: "collect",
    title: { en: "What we collect", am: "የምንሰበስበው መረጃ" },
    items: [
      {
        en: "Membership: your name, phone number, email, city or area, address, gender, date of birth, emergency contact, an optional photo for your member ID, and a password, which is stored only in scrambled (hashed) form.",
        am: "አባልነት፦ ስምዎ፣ ስልክ ቁጥርዎ፣ ኢሜይልዎ፣ ከተማዎ ወይም አካባቢዎ፣ አድራሻዎ፣ ጾታዎ፣ የትውልድ ቀንዎ፣ የአደጋ ጊዜ ተጠሪ፣ ለአባልነት መታወቂያዎ የሚሆን ፎቶ (አማራጭ) እና የይለፍ ቃል። የይለፍ ቃሉ የሚቀመጠው በማይነበብ (በተመሰጠረ) መልክ ብቻ ነው።",
      },
      {
        en: "Payments and gifts: the amount, payment method, transaction reference and the receipt you upload, so staff can check the payment against the club's account.",
        am: "ክፍያዎችና ስጦታዎች፦ ሠራተኞች ክፍያውን ከክለቡ ሂሳብ ጋር እንዲያረጋግጡ፣ የገንዘቡ መጠን፣ የክፍያ ዘዴ፣ የግብይት ማጣቀሻ ቁጥር እና የሚጭኑት ደረሰኝ።",
      },
      {
        en: "Messages and enquiries: what you write in the contact, sponsorship and support forms, with the contact details you give us.",
        am: "መልዕክቶችና ጥያቄዎች፦ በመገናኛ፣ በስፖንሰርሺፕ እና በድጋፍ ቅጾች ላይ የሚጽፉት ጽሑፍ እና የሚሰጡን የመገናኛ መረጃ።",
      },
    ],
  },
  {
    id: "use",
    title: { en: "How we use it", am: "መረጃውን እንዴት እንጠቀምበታለን" },
    items: [
      {
        en: "To register and verify your membership, issue your digital member ID, check payments, reply to your messages and keep a record of support the club has received.",
        am: "አባልነትዎን ለመመዝገብና ለማረጋገጥ፣ ዲጂታል የአባልነት መታወቂያዎን ለመስጠት፣ ክፍያዎችን ለማረጋገጥ፣ ለመልዕክቶችዎ ምላሽ ለመስጠት እና ክለቡ ያገኘውን ድጋፍ መዝግቦ ለመያዝ።",
      },
      {
        en: "We do not sell your information, share it with advertisers, or use it for anything unrelated to the club.",
        am: "መረጃዎን አንሸጥም፣ ለማስታወቂያ ድርጅቶች አናጋራም፣ ከክለቡ ጉዳይ ውጪም ለሌላ ዓላማ አንጠቀምበትም።",
      },
    ],
  },
  {
    id: "access",
    title: { en: "Who can see it", am: "መረጃውን ማን ማየት ይችላል" },
    items: [
      {
        en: "Only club staff whose role needs it: for example, membership staff see member details and finance staff see payments. Every staff action is recorded in an audit log.",
        am: "ሥራቸው የሚጠይቀው የክለቡ ሠራተኞች ብቻ፤ ለምሳሌ የአባልነት ሠራተኞች የአባላትን መረጃ፣ የፋይናንስ ሠራተኞች ደግሞ ክፍያዎችን ያያሉ። እያንዳንዱ የሠራተኛ እንቅስቃሴ በኦዲት መዝገብ ይመዘገባል።",
      },
      {
        en: "Receipts and member photos are private files. They are never public and can only be opened by you or by authorised staff.",
        am: "ደረሰኞችና የአባላት ፎቶዎች የግል ፋይሎች ናቸው። ለሕዝብ ፈጽሞ አይታዩም፤ ሊከፍቷቸው የሚችሉት እርስዎ ወይም ፈቃድ ያላቸው ሠራተኞች ብቻ ናቸው።",
      },
      {
        en: "When someone scans your member ID QR code, they see your membership number, level and status. Your name is shown only if you chose that option, which you can change in your member portal.",
        am: "አንድ ሰው የአባልነት መታወቂያዎን QR ኮድ ሲቃኝ የአባልነት ቁጥርዎን፣ ደረጃዎን እና ሁኔታዎን ያያል። ስምዎ የሚታየው ይህን አማራጭ ከመረጡ ብቻ ነው፤ በአባላት ገጽዎ ላይ መቀየር ይችላሉ።",
      },
      {
        en: "Donors who choose to give anonymously are never named publicly.",
        am: "ስማቸው ሳይገለጽ ለመስጠት የመረጡ ለጋሾች ስም በይፋ ፈጽሞ አይገለጽም።",
      },
    ],
  },
  {
    id: "youth",
    title: { en: "Young players", am: "ታዳጊ ተጫዋቾች" },
    items: [
      {
        en: "For youth players the club controls, profile by profile, whether a date of birth, nationality, photo or statistics are shown. Youth profiles are kept out of search engines.",
        am: "ለታዳጊ ተጫዋቾች የትውልድ ቀን፣ ዜግነት፣ ፎቶ ወይም ስታቲስቲክስ ይታይ እንደሆነ ክለቡ ለእያንዳንዱ ተጫዋች ለየብቻ ይወስናል። የታዳጊዎች ገጾች በፍለጋ ሞተሮች እንዳይገኙ ይደረጋል።",
      },
    ],
  },
  {
    id: "cookies",
    title: { en: "Cookies", am: "ኩኪዎች" },
    items: [
      {
        en: "We use only two cookies: one that keeps you signed in, and one that remembers your language. There are no advertising or tracking cookies.",
        am: "የምንጠቀመው ሁለት ኩኪዎችን ብቻ ነው፤ አንዱ እንደገቡ እንዲቆዩ የሚያደርግ፣ ሌላው የመረጡትን ቋንቋ የሚያስታውስ። የማስታወቂያ ወይም የመከታተያ ኩኪዎች የሉም።",
      },
    ],
  },
  {
    id: "rights",
    title: { en: "Your choices", am: "የእርስዎ ምርጫዎች" },
    items: [
      {
        en: "You can see and update your details in the member portal. To ask for a copy of your information, a correction, or for your account to be deleted, contact the club.",
        am: "መረጃዎን በአባላት ገጽ ላይ ማየትና ማስተካከል ይችላሉ። የመረጃዎን ቅጂ፣ እርማት ወይም መለያዎ እንዲሰረዝ ለመጠየቅ ክለቡን ያነጋግሩ።",
      },
      {
        en: "Information is stored on servers in Ethiopia and kept for as long as it is needed to run your membership and keep the club's financial records.",
        am: "መረጃው በኢትዮጵያ ውስጥ በሚገኙ ሰርቨሮች ላይ ይቀመጣል፤ አባልነትዎን ለማስተዳደርና የክለቡን የፋይናንስ መዝገብ ለመያዝ እስካስፈለገ ድረስ ይቆያል።",
      },
    ],
  },
];

const TERMS: Block[] = [
  {
    en: "Membership contributions support the club's football activities: training, equipment, kits, travel and youth development.",
    am: "የአባልነት መዋጮዎች የክለቡን የእግር ኳስ እንቅስቃሴዎች ይደግፋሉ፦ ልምምድ፣ መሣሪያዎች፣ ማሊያዎች፣ ጉዞ እና የታዳጊዎች እድገት።",
  },
  {
    en: "Your membership becomes active only after club staff have verified your payment. Until then it shows as pending in your member portal.",
    am: "አባልነትዎ የሚጀምረው የክለቡ ሠራተኞች ክፍያዎን ካረጋገጡ በኋላ ብቻ ነው። እስከዚያ ድረስ በአባላት ገጽዎ ላይ በመጠባበቅ ላይ ሆኖ ይታያል።",
  },
  {
    en: "Each membership level lasts for the period shown when you register. You can request a renewal from your member portal before it expires.",
    am: "እያንዳንዱ የአባልነት ደረጃ በምዝገባ ወቅት ለተገለጸው ጊዜ ያገለግላል። ጊዜው ከማለቁ በፊት ከአባላት ገጽዎ እድሳት መጠየቅ ይችላሉ።",
  },
  {
    en: "The club may decline an application if a payment cannot be verified, and may suspend a membership that was obtained with false details.",
    am: "ክፍያው ሊረጋገጥ ካልቻለ ክለቡ ማመልከቻውን ውድቅ ሊያደርግ ይችላል፤ በሐሰተኛ መረጃ የተገኘ አባልነትንም ሊያግድ ይችላል።",
  },
  {
    en: "Your digital member ID is personal. Please do not share it with others.",
    am: "ዲጂታል የአባልነት መታወቂያዎ የግልዎ ነው። እባክዎ ለሌሎች አያጋሩት።",
  },
  // TODO: confirm with client — refund policy (none is stated until the club decides one).
  {
    en: "For questions about a payment or a refund, contact the club.",
    am: "ስለ ክፍያ ወይም ተመላሽ ገንዘብ ጥያቄ ካለዎት ክለቡን ያነጋግሩ።",
  },
];

export default async function PrivacyPage() {
  const [{ t, lang }, s] = await Promise.all([getT(), getSettings()]);
  const L = (b: Block) => (lang === "am" ? b.am : b.en);
  return (
    <>
      <PageHero
        eyebrow={t("Your information")}
        title={t("Privacy & membership terms")}
        lead={t("Plain words on what the club collects, why, who can see it, and what membership means.")}
      />
      <section className="surface-light py-16 sm:py-24">
        <Container className="grid gap-14 lg:grid-cols-12">
          <nav aria-label={t("On this page")} className="lg:col-span-3">
            <ul className="space-y-2 text-sm lg:sticky lg:top-28">
              {PRIVACY.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="link-underline text-weave/70 hover:text-weave">
                    {L(sec.title)}
                  </a>
                </li>
              ))}
              <li>
                <a href="#terms" className="link-underline font-semibold text-weave">
                  {t("Membership terms")}
                </a>
              </li>
            </ul>
          </nav>
          <div className="max-w-3xl space-y-14 lg:col-span-9">
            <div>
              <p className="eyebrow text-sky-deep">{t("Privacy")}</p>
              <div className="mt-8 space-y-12">
                {PRIVACY.map((sec) => (
                  <section key={sec.id} id={sec.id} aria-labelledby={`${sec.id}-h`} className="scroll-mt-28">
                    <h2 id={`${sec.id}-h`} className="display text-[length:var(--text-display-sm)]">
                      {L(sec.title)}
                    </h2>
                    <ul className="mt-5 space-y-4 text-weave/80">
                      {sec.items.map((b) => (
                        <li key={b.en} className="border-l-2 border-sky/40 pl-4 leading-relaxed">
                          {L(b)}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
            <section id="terms" aria-labelledby="terms-h" className="scroll-mt-28 rounded-[var(--radius-card)] bg-white p-7 shadow-[0_18px_40px_-28px_rgba(18,26,21,0.4)] sm:p-10">
              <p className="eyebrow text-green-deep">{t("Membership")}</p>
              <h2 id="terms-h" className="display mt-3 text-[length:var(--text-display-sm)]">
                {t("Membership terms")}
              </h2>
              <ol className="mt-6 list-decimal space-y-4 pl-5 text-weave/80 marker:font-semibold marker:text-weave">
                {TERMS.map((b) => (
                  <li key={b.en} className="pl-2 leading-relaxed">
                    {L(b)}
                  </li>
                ))}
              </ol>
            </section>
            <p className="text-sm text-weave/60">
              {t("Questions about your information?")}{" "}
              <Link href="/contact" className="link-underline font-semibold text-weave">
                {t("Contact the club")}
              </Link>
              {s?.email ? <> · <a href={`mailto:${s.email}`} className="link-underline">{s.email}</a></> : null}
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
