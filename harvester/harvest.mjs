#!/usr/bin/env node
/**
 * Swan harvester — builds the app dataset from Wikidata.
 * Produces: data/painters.json, data/paintings.json
 * Usage:    node harvester/harvest.mjs   (or: npm run harvest)
 *
 * Painters: occupation painter (incl. subclasses), born before 1930 (public domain),
 *           >= 10 Wikipedia sitelinks. Fame tier from sitelink count.
 *           Country (P27) and movement (P135) are stored per painter.
 * Paintings: works (painting / fresco) credited to a selected painter with an image
 *            on Wikimedia Commons.
 *
 * Queries run against QLever (fast Wikidata mirror) with the official WDQS
 * endpoint as fallback.
 */
import { writeFileSync, mkdirSync } from "node:fs";

const ENDPOINTS = [
  "https://qlever.dev/api/wikidata",
  "https://query.wikidata.org/sparql",
];
const UA = "swan-art-quiz/0.2 (personal project; local dev)";
const LANG = "en";
const MAX_PAINTINGS = 45000; // hard cap so the bundled JSON stays reasonable
const BATCH = 15; // painters per paintings query
const BATCH_LIMIT = 4000;
const PAINTER_LIMIT = 6000; // top painters by sitelinks considered for selection

const PREFIXES = `PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX wikibase: <http://wikiba.se/ontology#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX schema: <http://schema.org/>
`;

async function sparqlOnce(endpoint, query) {
  const url = endpoint + "?format=json&query=" + encodeURIComponent(PREFIXES + query);
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/sparql-results+json" },
  });
  if (!res.ok) throw new Error(`${endpoint} ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  if (!json.results) throw new Error(`${endpoint}: unexpected response`);
  const vars = json.head.vars;
  return json.results.bindings.map((b) => Object.fromEntries(vars.map((v) => [v, b[v]?.value ?? null])));
}

async function sparql(query, retries = 3) {
  let lastErr;
  for (const endpoint of ENDPOINTS) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        return await sparqlOnce(endpoint, query);
      } catch (e) {
        lastErr = e;
        console.log(`  [${endpoint.split("/")[2]}] retry ${attempt}: ${e.message.slice(0, 100)}`);
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
  }
  throw lastErr;
}

// 1. Notable painters (fame metric = sitelinks count), with country + movement + enwiki article
const PAINTERS_Q = `
SELECT ?painter ?painterLabel ?birth ?death ?movementLabel ?countryLabel ?sitelinks ?article WHERE {
  ?painter wdt:P106/wdt:P279* wd:Q1028181;
           wdt:P569 ?birth;
           wikibase:sitelinks ?sitelinks.
  FILTER(YEAR(?birth) < 1930 && ?sitelinks > 10)
  OPTIONAL { ?painter wdt:P570 ?death. }
  OPTIONAL { ?painter wdt:P135 ?movement. ?movement rdfs:label ?movementLabel. FILTER(LANG(?movementLabel) = "${LANG}") }
  OPTIONAL { ?painter wdt:P27 ?country. ?country rdfs:label ?countryLabel. FILTER(LANG(?countryLabel) = "${LANG}") }
  OPTIONAL { ?article schema:about ?painter. ?article schema:isPartOf <https://en.wikipedia.org/>. }
  OPTIONAL { ?painter rdfs:label ?painterLabel. FILTER(LANG(?painterLabel) = "${LANG}") }
}
ORDER BY DESC(?sitelinks)
LIMIT ${PAINTER_LIMIT}`;

function fame(sitelinks) {
  if (sitelinks >= 80) return 1;
  if (sitelinks >= 50) return 2;
  if (sitelinks >= 35) return 3;
  return 4;
}

const id = (uri) => uri.split("/").pop();

async function main() {
  console.log("Fetching painters...");
  const painterRows = await sparql(PAINTERS_Q);
  const painters = new Map();
  for (const r of painterRows) {
    const qid = id(r.painter);
    const sitelinks = Number(r.sitelinks);
    if (!painters.has(qid)) {
      painters.set(qid, {
        id: qid,
        name: r.painterLabel ?? qid,
        born: Number((r.birth ?? "").slice(0, 4)) || null,
        died: Number((r.death ?? "").slice(0, 4)) || null,
        movement: r.movementLabel ?? null,
        country: r.countryLabel ?? null,
        sitelinks,
        fame: fame(sitelinks),
        wikiUrl: r.article ?? null,
        bio: null, // fill from Wikipedia summary API or hand-writing
      });
    } else {
      const p = painters.get(qid);
      if (!p.movement && r.movementLabel) p.movement = r.movementLabel;
      if (!p.country && r.countryLabel) p.country = r.countryLabel;
      if (!p.wikiUrl && r.article) p.wikiUrl = r.article;
    }
  }
  console.log(`  ${painters.size} painters with >10 sitelinks (top ${PAINTER_LIMIT} by fame)`);

  // Painter selection across fame tiers, weighted towards the famous
  const all = [...painters.values()].sort((a, b) => b.sitelinks - a.sitelinks);
  const band = (min, max, n) => all.filter((p) => p.sitelinks >= min && p.sitelinks < max).slice(0, n);
  const top = [
    ...band(80, 1000000, 150),
    ...band(50, 80, 50),
    ...band(35, 50, 50),
    ...band(20, 35, 40),
    ...band(10, 20, 30),
  ];
  console.log(`Selection: ${top.length} painters across 5 fame bands`);

  // 2. Their paintings that have an image on Commons, in batches
  const paintings = [];
  const seen = new Set();
  const batches = [];
  for (let i = 0; i < top.length; i += BATCH) batches.push(top.slice(i, i + BATCH));
  for (const [bi, batch] of batches.entries()) {
    if (paintings.length >= MAX_PAINTINGS) break;
    const values = batch.map((p) => "wd:" + p.id).join(" ");
    const q = `SELECT ?painter ?work ?workLabel ?workImage ?created WHERE {
  VALUES ?painter { ${values} }
  ?work wdt:P170 ?painter;
        wdt:P18 ?workImage;
  { ?work wdt:P31/wdt:P279* wd:Q3305213. }   # painting incl. subclasses (history painting, portrait, ...)
  UNION { ?work wdt:P31/wdt:P279* wd:Q93184. } # fresco
  OPTIONAL { ?work wdt:P571 ?created. }
  OPTIONAL { ?work rdfs:label ?workLabel. FILTER(LANG(?workLabel) = "${LANG}") }
} ORDER BY ?painter ?work LIMIT ${BATCH_LIMIT}`;
    const rows = await sparql(q);
    let added = 0;
    for (const r of rows) {
      const qid = id(r.work);
      if (seen.has(qid) || !painters.has(id(r.painter))) continue;
      seen.add(qid);
      paintings.push({
        id: qid,
        painterId: id(r.painter),
        title: r.workLabel ?? "Untitled",
        year: Number((r.created ?? "").slice(0, 4)) || null,
        image: r.workImage, // Commons file — most pre-1900 works are PD; verify per-image before shipping
        source: "Wikimedia Commons via Wikidata",
        license: "verify-per-image",
      });
      added++;
      if (paintings.length >= MAX_PAINTINGS) break;
    }
    console.log(`  batch ${bi + 1}/${batches.length}: +${added} (${paintings.length} total)`);
  }

  // Keep only painters that have at least 3 paintings in the set
  const counts = new Map();
  for (const p of paintings) counts.set(p.painterId, (counts.get(p.painterId) ?? 0) + 1);
  const keep = new Set(top.filter((p) => counts.get(p.id) >= 3).map((p) => p.id));

  // Some entities have no label in the queried languages — fall back to the
  // MediaWiki API so we never ship raw Q-ids as painter names.
  const unnamed = [...painters.values()].filter((p) => keep.has(p.id) && /^Q\d+$/.test(p.name));
  if (unnamed.length) {
    console.log(`Fetching labels for ${unnamed.length} unlabeled painters...`);
    const ids = unnamed.map((p) => p.id).join("|");
    const api = `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels&ids=${ids}`;
    const res = await fetch(api, { headers: { "User-Agent": UA, Accept: "application/json" } });
    const j = await res.json();
    for (const p of unnamed) {
      const labels = Object.values(j.entities?.[p.id]?.labels ?? {});
      const en = j.entities?.[p.id]?.labels?.en?.value;
      const name = en ?? labels.map((l) => l.value).sort()[0];
      if (name) p.name = name;
    }
  }

  // Wikipedia bio excerpts (intro, plain text, CC BY-SA — excerpt + link to article)
  const withWiki = [...painters.values()].filter((p) => keep.has(p.id) && p.wikiUrl);
  if (withWiki.length) {
    console.log(`Fetching Wikipedia bio excerpts for ${withWiki.length} painters...`);
    const norm = (t) => t.replace(/_/g, " ").trim().toLowerCase();
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; i < withWiki.length; i += 20) {
      const batch = withWiki.slice(i, i + 20);
      const titles = batch.map((p) => decodeURIComponent(p.wikiUrl.replace("https://en.wikipedia.org/wiki/", "")));
      const api = "https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=1&explaintext=1&exchars=600&redirects=1&titles="
        + titles.map(encodeURIComponent).join("|");
      let j = null;
      for (let attempt = 1; attempt <= 5 && !j; attempt++) {
        const res = await fetch(api, { headers: { "User-Agent": UA, Accept: "application/json" } });
        if (res.status === 429) { await sleep(attempt * 5000); continue; }
        j = await res.json();
      }
      const q = j?.query ?? {};
      const byNorm = {};
      for (const pg of Object.values(q.pages ?? {})) byNorm[norm(pg.title)] = pg.extract ?? null;
      for (const r of q.redirects ?? []) byNorm[norm(r.from)] = byNorm[norm(r.to)] ?? null;
      for (let k = 0; k < batch.length; k++) {
        const extract = byNorm[norm(titles[k])];
        if (extract) {
          const clean = extract.replace(/\s*\n+\s*/g, " ").trim();
          batch[k].bio = clean.length > 600 ? clean.slice(0, 597).trimEnd() + "…" : clean;
        }
      }
      await sleep(1200); // respect API rate limits
    }
  }

  mkdirSync(new URL("../data/", import.meta.url), { recursive: true });
  const outPainters = [...painters.values()].filter((p) => keep.has(p.id));
  const outPaintings = paintings.filter((p) => keep.has(p.painterId));
  writeFileSync(new URL("../data/painters.json", import.meta.url), JSON.stringify(outPainters, null, 2));
  writeFileSync(new URL("../data/paintings.json", import.meta.url), JSON.stringify(outPaintings, null, 2));
  console.log(`Wrote data/painters.json (${outPainters.length}) and data/paintings.json (${outPaintings.length})`);
  console.log("Fame distribution:", [1, 2, 3, 4].map((f) => `f${f}:${outPainters.filter((p) => p.fame === f).length}`).join(" "));
  const withCountry = outPainters.filter((p) => p.country).length;
  const withMovement = outPainters.filter((p) => p.movement).length;
  console.log(`Painters with country: ${withCountry}/${outPainters.length}, with movement: ${withMovement}/${outPainters.length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
