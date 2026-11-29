import paintersRaw from "../data/painters.json";
import paintingsRaw from "../data/paintings.json";

export interface Painter {
  id: string;
  name: string;
  born: number | null;
  died: number | null;
  movement: string | null;
  country: string | null;
  sitelinks: number;
  fame: 1 | 2 | 3 | 4;
  wikiUrl: string | null;
  bio: string | null;
}

export interface Painting {
  id: string;
  painterId: string;
  title: string;
  year: number | null;
  image: string;
  source: string;
  license: string;
}

export const painters = paintersRaw as Painter[];
export const paintings = paintingsRaw as Painting[];

export const painterById = new Map(painters.map((p) => [p.id, p]));
export const paintingById = new Map(paintings.map((w) => [w.id, w]));

/** Commons thumbnail URL at a given width (fast to load, keeps the original for detail view). */
export function thumb(image: string, width = 600): string {
  return image.includes("Special:FilePath/")
    ? `${image}?width=${width}`
    : image;
}

export function fullName(p: Painter): string {
  return p.name;
}
