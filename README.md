# Swan 🦢

A mobile app to browse public-domain paintings with painter biographies, plus a quiz where you guess who painted what.

## Structure

```
swan/
  app.json, package.json, index.ts   Expo app config
  src/
    App.tsx                          Tab navigation (Browse / Quiz / Saved / Settings)
    data.ts                          Dataset types + Commons thumbnail helper
    quiz.ts                          Round builder: fame tiers, country/movement filters,
                                     difficulty = closeness of distractors
    screens/
      GalleryScreen.tsx              Searchable 2-column grid
      DetailScreen.tsx                Painting detail + painter bio + save
      QuizSetupScreen.tsx             Difficulty / country / movement filters
      QuizScreen.tsx                 Round flow, scoring, feedback
  harvester/
    harvest.mjs                      Wikidata SPARQL pipeline (painters + paintings)
  data/
    painters.json                    175 painters, fame 1-4 (Wikidata sitelinks), with country + movement
    paintings.json                   41,454 paintings with Commons images
```

## Run it

```bash
cd ~/code/swan
npm install
npm start          # then press i (iOS simulator) or scan the QR code with Expo Go
```

## Web / Netlify

Live at **https://swan-art.netlify.app** (open on your phone).

The app also runs in the browser (React Native Web), which is how you use it from your phone:

```bash
npm run build:web      # exports the static site to dist/
npm run deploy         # build + `netlify deploy --prod --dir=dist` (needs Netlify login)
```

Or connect the repo to Netlify — `netlify.toml` already sets `publish = "dist"` and the build command.

## Data pipeline

```bash
npm run harvest    # re-runs harvester/harvest.mjs against Wikidata (QLever mirror, WDQS fallback)
```

- Painters: `occupation = painter`, born before 1930, ≥10 Wikipedia language editions; country (P27) and movement (P135) included.
- Fame tier from sitelinks: ≥80 → 1, ≥50 → 2, ≥35 → 3, else 4. Selection is spread across tiers (150/50/50/40/30).
- Paintings: `instance of painting` (or fresco) with an image on Wikimedia Commons, capped at 45k rows.
- Quiz difficulty: easy = famous painters + distractors from other movements; hard = rarer painters + same-movement distractors.

## TODO / next steps

- [ ] Verify Commons image licenses per file before shipping (most pre-1900 works are PD; use the Commons API extmetadata).
- [ ] Bundle images offline (~800px JPEGs) instead of remote loading.
- [ ] Painter bios: 2-3 original sentences per painter (Wikipedia text is CC BY-SA; quote+link is OK, remixing is not).
- [x] Country (P27) and movement in the dataset; quiz filters use them.
- [ ] Difficulty adaptation: unlock fame tiers 3-4 when accuracy > 70%.
- [ ] French localization.
