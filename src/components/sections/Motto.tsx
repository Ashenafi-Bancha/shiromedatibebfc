import type { ReactNode } from "react";
import { Container } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { getT } from "@/i18n/server";

/** Highlights one word (ጥበበኛ / "wise", the "Tibeb" in the club's name) in brand yellow. */
function highlight(text: string, word: RegExp): ReactNode[] {
  return text.split(word).map((part, i) =>
    word.test(part) ? (
      <span key={i} className="text-yellow">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

// How the club's guiding words show up day to day.
// TODO: confirm with client — the three descriptions are drawn from the club's own guiding words.
const VALUES = [
  { title: "Good character", body: "Discipline, respect and honesty are coached as seriously as passing and shooting.", color: "bg-sky" },
  { title: "Reverence", body: "Humble in victory, grateful in defeat, and mindful of the Creator who gives every talent.", color: "bg-yellow" },
  { title: "Family", body: "Players who honour their parents and make their families proud, on the pitch and off it.", color: "bg-green" },
] as const;

/** The club's purpose: the guiding words in context, with the values behind them. */
export async function Motto({ amharic, english, tone = "dark" }: { amharic: string; english: string; tone?: "dark" | "light" }) {
  if (!amharic && !english) return null;
  const { t, lang } = await getT();
  const dark = tone === "dark";
  const statement = lang === "am" ? amharic || english : english || amharic;
  const soft = dark ? "text-chalk/70" : "text-weave/70";
  return (
    <section aria-labelledby="purpose-title" className={`relative overflow-hidden py-20 sm:py-28 ${dark ? "grain bg-ink text-chalk" : "surface-light"}`}>
      <div className="tibeb-field pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden />
      <Container className="relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <FadeIn y={10}>
              <p className="eyebrow text-yellow">{t("Why we play")}</p>
              <h2 id="purpose-title" className="display mt-4 text-[length:var(--text-display-md)]">
                {t("Raising a wise generation")}
              </h2>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className={`mt-6 max-w-md text-lg leading-relaxed ${soft}`}>
                {t("Tibeb means wisdom as well as craft. It is more than our name: it is what we set out to grow. Football is how we teach it, and everything the club does, on the pitch and off it, serves one aim.")}
              </p>
            </FadeIn>
          </div>
          <div className="lg:col-span-7">
            <FadeIn delay={0.15}>
              <p lang={statement === amharic ? "am" : "en"} className={`border-l-4 border-yellow pl-5 text-[clamp(1.35rem,2.6vw,2.25rem)] font-semibold leading-snug sm:pl-7 ${statement === amharic ? "ethiopic" : ""}`}>
                {statement === amharic ? highlight(amharic, /(ጥበበኛ)/) : highlight(english, /(\bwise\b)/i)}
              </p>
              {lang === "en" && amharic && english && (
                <p lang="am" className={`ethiopic mt-4 pl-6 text-base leading-relaxed sm:pl-8 ${dark ? "text-chalk/50" : "text-weave/50"}`}>
                  {amharic}
                </p>
              )}
            </FadeIn>
          </div>
        </div>
        <ul className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-current/10 bg-current/10 sm:grid-cols-3">
          {VALUES.map((v, i) => (
            <FadeIn as="li" key={v.title} delay={0.2 + i * 0.08} className={`p-6 ${dark ? "bg-ink" : "bg-chalk"}`}>
              <span className={`block h-1 w-8 rounded-full ${v.color}`} aria-hidden />
              <h3 className="mt-4 text-lg font-semibold">{t(v.title)}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${soft}`}>{t(v.body)}</p>
            </FadeIn>
          ))}
        </ul>
      </Container>
    </section>
  );
}
