import { painters, paintings, Painter, Painting } from "./data";

export type Level = "easy" | "medium" | "hard";
export type Mode = "round" | "streak";

export interface QuizFilters {
  level: Level;
  country: string | "all";
  movement: string | "all";
}

export interface Question {
  painting: Painting;
  answer: Painter;
  options: Painter[]; // 4, shuffled
}

const LEVEL_FAME_CAP: Record<Level, number> = { easy: 1, medium: 2, hard: 4 };

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function availableMovements(): string[] {
  const s = new Set(painters.map((p) => p.movement).filter(Boolean) as string[]);
  return [...s].sort();
}

/** Countries ranked by number of painters in the dataset. */
export function availableCountries(): string[] {
  const counts = new Map<string, number>();
  for (const p of painters) {
    if (p.country) counts.set(p.country, (counts.get(p.country) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}

export function poolFor(filters: QuizFilters): Painting[] {
  const cap = LEVEL_FAME_CAP[filters.level];
  const base = (fameCap: number | null) =>
    new Set(
      painters
        .filter((p) => fameCap === null || p.fame <= fameCap)
        .filter((p) => filters.country === "all" || p.country === filters.country)
        .filter((p) => filters.movement === "all" || p.movement === filters.movement)
        .map((p) => p.id)
    );
  const withCap = paintings.filter((w) => base(cap).has(w.painterId));
  // The fame cap only tunes distractor difficulty — it must never make a
  // movement/country unplayable. If the pool is too small, relax the cap.
  if (withCap.length >= 10) return withCap;
  return paintings.filter((w) => base(null).has(w.painterId));
}

export function buildRound(filters: QuizFilters, size = 10): Question[] {
  const pool = shuffle(poolFor(filters)).slice(0, size);
  return pool.map((painting) => {
    const answer = painters.find((p) => p.id === painting.painterId)!;
    const others = painters.filter((p) => p.id !== answer.id);
    const sameMovement = others.filter(
      (p) => p.movement && p.movement === answer.movement && p.fame <= LEVEL_FAME_CAP[filters.level] + 1
    );
    const sameEra = others.filter(
      (p) =>
        !sameMovement.includes(p) &&
        answer.born != null &&
        p.born != null &&
        Math.abs(p.born - answer.born) < 30
    );
    const rest = others.filter((p) => !sameMovement.includes(p) && !sameEra.includes(p));
    // Difficulty = closeness of distractors
    const prefer =
      filters.level === "hard"
        ? [...sameMovement, ...sameEra]
        : filters.level === "medium"
          ? shuffle([...sameEra, ...sameMovement]).concat(shuffle(rest))
          : shuffle([...rest, ...sameEra]);
    const distract = prefer.slice(0, 3);
    while (distract.length < 3) distract.push(rest[distract.length]);
    return { painting, answer, options: shuffle([answer, ...distract.slice(0, 3)]) };
  });
}
