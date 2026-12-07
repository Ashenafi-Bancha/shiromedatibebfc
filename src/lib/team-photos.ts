// Team photos supplied by the club (images/teams/<slug>, optimised by `npm run images`).
// Alt text never names a child (safeguarding). Add a line here when new photos are added;
// photos without one fall back to "<Team> players".
import { TEAM_PHOTO_FILES } from "./team-photos.generated";

const ALT: Record<string, string> = {
  "main-team-01": "The Main Team lined up at the stadium before a match",
  "main-team-02": "The Main Team squad with a club official at the stadium",
  "main-team-03": "The Main Team with the club flag under a blue sky",
  "main-team-04": "The squad and staff holding the Ethiopian flag on a rainy match day",
  "main-team-05": "The Main Team lined up in front of the stand",
  "main-team-06": "The Main Team on the running track before kick-off",
  "main-team-07": "Players and a coach in a team photo with match balls",
  "main-team-08": "The Main Team in their dark kit before a match",
  "main-team-09": "The squad with club officials seated in front",
  "main-team-10": "A Main Team player dribbling past an opponent",
  "main-team-11": "A Main Team player running with the ball",
  "main-team-12": "A player signing for the club at the signing table",
  "main-team-13": "A new signing holding up his club shirt",
  "main-team-14": "Players running onto the pitch together",
  "main-team-achievement": "A player holding a trophy and a certificate with a coach",
  "u10-01": "The U10 squad lined up on the pitch",
  "u10-02": "Two U10 players in the club kit",
  "u10-03": "A U10 player with his foot on the ball",
  "u10-04": "Three U10 players posing on the pitch",
  "u10-05": "The U10 squad kneeling with their footballs",
  "u13-01": "The U13 squad gathered together on the pitch",
  "u13-02": "U13 players in a group photo after a match",
  "u13-03": "The U13 squad lined up at the stadium",
  "u13-04": "U13 captains with the referees before kick-off",
  "u13-achievement": "A U13 player receiving a certificate",
  "u15-01": "The U15 squad lined up before a match",
  "u17-01": "The U17 squad lined up at the stadium",
  "u17-02": "The U17 squad in a team photo before kick-off",
  "u17-03": "The U17 squad and substitutes before a match",
  "u17-04": "The U17 team lined up on the pitch",
  "u17-05": "U17 players during a match",
  "u17-06": "The U17 squad in orange with their coach",
  "u17-07": "The U17 team in their orange kit",
};

/** The photo used as each team's hero and card image (also the seed's Team.photoUrl). */
export const TEAM_HERO: Record<string, string> = {
  u7: "/images/u7-flex.webp",
  u10: "/images/teams/u10/u10-05.webp",
  u13: "/images/teams/u13/u13-01.webp",
  u15: "/images/teams/u15/u15-01.webp",
  u17: "/images/teams/u17/u17-01.webp",
  "main-team": "/images/teams/main-team/main-team-01.webp",
};

export type TeamPhoto = { src: string; w: number; h: number; alt: string | null };

/** The club's photos for one team. `alt` is English (translate with t()); null means use a generic label. */
export function teamPhotos(slug: string): TeamPhoto[] {
  return (TEAM_PHOTO_FILES[slug] ?? []).map((p) => {
    const key = p.src.split("/").pop()!.replace(/\.webp$/, "");
    return { ...p, alt: ALT[key] ?? null };
  });
}
