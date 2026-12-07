// Converts the club's source photos in /images to optimised WebP in /public/images
// and builds a transparent crest + favicon set from the logo.
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import path from "node:path";

const SRC = path.resolve("images");
const OUT = path.resolve("public/images");
mkdirSync(OUT, { recursive: true });

const map = {
  "academy-players.png": "academy-trio",
  "photo_2026-12-02_21-41-59.jpg": "main-team-official",
  "photo_2026-12-02_21-41-54.jpg": "main-team-walkout",
  "photo_2026-12-02_21-40-00.jpg": "match-action",
  "photo_2026-12-02_21-39-20.jpg": "squad-lineup",
  "photo_2026-12-02_21-39-52.jpg": "coin-toss",
  "photo_2026-12-02_21-40-06.jpg": "officials-captains",
  "photo_2026-12-02_21-40-21.jpg": "medal-day",
  "photo_2026-12-02_21-40-30.jpg": "recognition",
  "photo_2026-12-02_21-41-38.jpg": "alumni-gullele",
  "photo_2026-11-30_15-36-10.jpg": "alumni-visit",
  "photo_2026-12-02_21-40-42.jpg": "youth-ball-1",
  "photo_2026-12-02_21-40-49.jpg": "youth-ball-2",
  "photo_2026-12-02_21-40-54.jpg": "youth-ball-3",
  "photo_2026-12-02_21-41-00.jpg": "u7-flex",
  "photo_2026-12-02_21-41-05.jpg": "coach-1",
  "photo_2026-12-02_21-41-12.jpg": "coach-2",
  "photo_2026-12-02_21-41-28.jpg": "youth-group",
};

for (const [file, name] of Object.entries(map)) {
  const info = await sharp(path.join(SRC, file))
    .rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(OUT, `${name}.webp`));
  console.log(name, info.width, info.height);
}

// Crest: knock out the white background outside the shield (flood fill from corners).
const logo = sharp(path.join(SRC, "logo.jpg")).ensureAlpha();
const { data, info } = await logo.raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const seen = new Uint8Array(w * h);
const stack = [0, w - 1, (h - 1) * w, h * w - 1];
const isWhite = (i) => data[i * 4] > 232 && data[i * 4 + 1] > 232 && data[i * 4 + 2] > 232;
while (stack.length) {
  const p = stack.pop();
  if (seen[p] || !isWhite(p)) continue;
  seen[p] = 1;
  data[p * 4 + 3] = 0;
  const x = p % w, y = (p / w) | 0;
  if (x > 0) stack.push(p - 1);
  if (x < w - 1) stack.push(p + 1);
  if (y > 0) stack.push(p - w);
  if (y < h - 1) stack.push(p + w);
}
const crest = sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim();
await crest.clone().png().toFile(path.join(OUT, "crest.png"));
await crest.clone().resize(320).webp({ quality: 90 }).toFile(path.join(OUT, "crest.webp"));
await crest.clone().resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile("src/app/icon.png");
await crest.clone().resize(150, 150, { fit: "contain", background: "#080B09" })
  .extend({ top: 15, bottom: 15, left: 15, right: 15, background: "#080B09" })
  .png().toFile("src/app/apple-icon.png");
console.log("crest + icons done");

// Supporter logos and photos (images/supporters → public/images/supporters).
// Logos keep transparency and are fitted inside a box; portraits are cropped square.
const SUP_OUT = path.join(OUT, "supporters");
mkdirSync(SUP_OUT, { recursive: true });
const supporters = {
  "Abel-Birhanu(youtuber).jpg": ["abel-birhanu", "photo"],
  "athlete-in-action.png": ["athletes-in-action", "logo"],
  "sport-the-bridge.jpg": ["sport-the-bridge", "logo"],
  "temsalet-kitchen.png": ["temsalet-kitchen", "logo"],
  "world-vision.png": ["world-vision", "logo"],
  "መልዕክተኛዉ.jpg": ["melektegnaw", "photo"],
};
for (const [file, [name, kind]] of Object.entries(supporters)) {
  let img = sharp(path.join(SRC, "supporters", file)).rotate();
  img = kind === "photo"
    ? img.resize(480, 480, { fit: "cover", position: "attention" })
    : img.ensureAlpha().trim({ threshold: 12 }).resize({ width: 640, height: 320, fit: "inside", withoutEnlargement: true });
  const info = await img.webp({ quality: 86, alphaQuality: 100 }).toFile(path.join(SUP_OUT, `${name}.webp`));
  console.log("supporter", name, info.width, info.height);
}

// Payment provider logos (images/accounts → public/images/accounts).
const ACC_OUT = path.join(OUT, "accounts");
mkdirSync(ACC_OUT, { recursive: true });
for (const name of ["cbe", "telebirr"]) {
  const info = await sharp(path.join(SRC, "accounts", `${name}.jpg`))
    .trim({ threshold: 18 })
    .resize({ width: 480, height: 240, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(path.join(ACC_OUT, `${name}.webp`));
  console.log("account logo", name, info.width, info.height);
}

// Team photos (images/teams/<team slug>/* → public/images/teams/<team slug>/<slug>-NN.webp).
// The folder decides the team, whatever the file is called. Writes src/lib/team-photos.generated.ts
// with each photo's size; alt text and the hero choice live in src/lib/team-photos.ts.
{
  const { readdirSync, writeFileSync } = await import("node:fs");
  const TEAMS_SRC = path.join(SRC, "teams");
  const TEAMS_OUT = path.join(OUT, "teams");
  const manifest = {};
  for (const slug of readdirSync(TEAMS_SRC).sort()) {
    const files = readdirSync(path.join(TEAMS_SRC, slug)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
    if (!files.length) continue;
    mkdirSync(path.join(TEAMS_OUT, slug), { recursive: true });
    manifest[slug] = [];
    for (const file of files) {
      // "u10-03.jpeg" in the u13 folder becomes "u13-03"; "main-team-achievement.jpeg" stays as is.
      const name = `${slug}-${path.parse(file).name.replace(/^(main-team|u\d+)-?/i, "")}`;
      const info = await sharp(path.join(TEAMS_SRC, slug, file))
        .rotate()
        .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(path.join(TEAMS_OUT, slug, `${name}.webp`));
      manifest[slug].push({ src: `/images/teams/${slug}/${name}.webp`, w: info.width, h: info.height });
    }
    console.log("team", slug, files.length);
  }
  writeFileSync(
    "src/lib/team-photos.generated.ts",
    `// Generated by scripts/optimize-images.mjs from images/teams. Do not edit by hand.\nexport const TEAM_PHOTO_FILES: Record<string, { src: string; w: number; h: number }[]> = ${JSON.stringify(manifest, null, 2)};\n`,
  );
}
