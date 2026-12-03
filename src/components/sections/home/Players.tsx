import { Container, EmptyState, SectionHeading } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { PlayerCard } from "@/components/ui/cards";
import { ButtonLink } from "@/components/ui/Button";

type P = Parameters<typeof PlayerCard>[0]["p"];

export function Players({ players }: { players: P[] }) {
  return (
    <section aria-label="Featured players" className="bg-ink py-24 text-chalk sm:py-36">
      <Container>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading eyebrow="Featured players" index="04" title="Faces of the club" />
          <ButtonLink href="/players" variant="outline" className="self-start text-chalk lg:self-auto" arrow>
            All players
          </ButtonLink>
        </div>
        {players.length ? (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {players.map((p, i) => (
              <FadeIn key={p.slug} delay={i * 0.08} className={i % 2 ? "lg:mt-16" : ""}>
                <PlayerCard p={p} />
              </FadeIn>
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-14"
            title="Player profiles are on their way"
            body="The club is preparing approved player profiles. Youth player information is only published with consent."
          />
        )}
      </Container>
    </section>
  );
}
