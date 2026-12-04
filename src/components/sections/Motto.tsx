import type { ReactNode } from "react";
import { Container } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { getT } from "@/i18n/server";

/** Highlights one word (ጥበበኛ / "wise" — the "Tibeb" in the club's name) in brand yellow. */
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

const Diamond = ({ color }: { color: string }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
    <path d="M6 0 12 6 6 12 0 6Z" fill={color} />
  </svg>
);

export async function Motto({ amharic, english, tone = "dark" }: { amharic: string; english: string; tone?: "dark" | "light" }) {
  if (!amharic && !english) return null;
  const { lang } = await getT();
  const dark = tone === "dark";
  return (
    <section aria-labelledby="motto-title" className={`relative overflow-hidden py-20 sm:py-28 ${dark ? "grain bg-ink text-chalk" : "surface-light"}`}>
      <div className="tibeb-field pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden />
      <Container className="relative text-center">
        <FadeIn y={10}>
          <p id="motto-title" className={`eyebrow flex items-center justify-center gap-3 ${dark ? "text-chalk/60" : "text-weave/60"}`}>
            <Diamond color="#1CB6DE" />
            {lang === "am" ? <span className="ethiopic tracking-normal">መሪ ቃላችን</span> : <>Our motto <span className="ethiopic tracking-normal">· መሪ ቃል</span></>}
            <Diamond color="#86C23A" />
          </p>
        </FadeIn>
        <figure className="mx-auto mt-10 max-w-5xl">
          {amharic && (
            <FadeIn delay={0.1}>
              <blockquote lang="am" className="ethiopic text-[clamp(1.3rem,3.6vw,3.25rem)] font-bold leading-[1.45]">
                {highlight(amharic, /(ጥበበኛ)/)}
              </blockquote>
            </FadeIn>
          )}
          {english && lang === "en" && (
            <FadeIn delay={0.25}>
              <figcaption className={`mx-auto mt-8 max-w-3xl text-lg leading-relaxed sm:text-2xl ${dark ? "text-chalk/70" : "text-weave/70"}`}>
                “{highlight(english, /(\bwise\b)/i)}”
              </figcaption>
            </FadeIn>
          )}
        </figure>
        <div className="mx-auto mt-12 flex w-40 items-center gap-2" aria-hidden>
          <span className="h-px flex-1 bg-sky/60" />
          <Diamond color="#FCEE2E" />
          <span className="h-px flex-1 bg-green/60" />
        </div>
      </Container>
    </section>
  );
}
