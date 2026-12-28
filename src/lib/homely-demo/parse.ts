// A small, in-browser version of Homely's simple search reader
// (supabase/functions/search/fallback.ts in github.com/haybraham360/Homely).
// It only reads what is plainly written and never guesses. Unlike the original, it also
// remembers where in the sentence each thing was found, so the demo can highlight it.
import { places, stays, tags, type Place, type Stay } from "./data";

export type Field = "place" | "rooms" | "guests" | "nights" | "dates" | "price" | "type" | "amenity" | "vibe" | "rule" | "sort";

/** One highlighted stretch of the guest's sentence. `excluded` marks "not in X" / "no gen". */
export type Span = { start: number; end: number; field: Field; label: string; excluded?: boolean };

export type Reading = {
  spans: Span[];
  places: Place[];
  excludedPlaces: Place[];
  bedrooms: number | null;
  guests: number | null;
  nights: number | null;
  dates: "tonight" | "tomorrow" | null;
  budget: { max: number; basis: "per_night" | "whole_stay" } | null;
  types: string[];
  amenities: string[];
  vibes: string[];
  rules: ("pets" | "events" | "smoking")[];
  sort: "relevance" | "price_low" | "price_high";
};

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};
const N = `(\\d{1,2}|${Object.keys(NUMBER_WORDS).join("|")})`;
const toNumber = (w: string) => NUMBER_WORDS[w] ?? Number(w);

const TYPE_PHRASES: [string, string, string][] = [
  ["self contained", "studio", "Studio"],
  ["self con", "studio", "Studio"],
  ["studio", "studio", "Studio"],
  ["guest house", "guesthouse", "Guest house"],
  ["guesthouse", "guesthouse", "Guest house"],
  ["hotel room", "hotel_room", "Hotel room"],
  ["hotel", "hotel_room", "Hotel room"],
  ["apartment", "apartment", "Apartment"],
  ["flat", "apartment", "Apartment"],
  ["penthouse", "penthouse", "Penthouse"],
  ["duplex", "duplex", "Duplex"],
  ["villa", "villa", "Villa"],
  ["house", "house", "House"],
];

/** Everyday words that are also names or tags; the simple reader skips them (Claude reads them in context). */
const AMBIGUOUS = new Set(["the capital", "landmark", "budget", "outside"]);

const NEGATIONS = new Set(["not", "no", "without", "except"]);
const NOT_NEGATIONS = new Set(["pass", "more"]);
const FILLERS = new Set(["on", "the", "in", "at", "near", "around", "inside", "a", "an", "any", "be", "from"]);

/** Whether a match starting at `at` is left out: "not on the island", "no gen", "no be lekki". */
function negated(text: string, at: number): boolean {
  const before = text.slice(0, at).split(/[^a-z0-9]+/).filter(Boolean);
  for (let i = before.length - 1; i >= 0 && i >= before.length - 4; i--) {
    const w = before[i]!;
    if (NEGATIONS.has(w)) return !NOT_NEGATIONS.has(before[i + 1] ?? "");
    if (!FILLERS.has(w)) return false;
  }
  return false;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const word = (phrase: string) => new RegExp(`(?<![a-z0-9])${escape(phrase).replace(/ /g, "[\\s,.-]+")}(?![a-z0-9])`, "g");

/**
 * Finds whole-word phrases, longest first, so "lekki phase 1" wins over "lekki".
 * Each stretch of text is used once: matches are blanked out of `masked` as they are found.
 */
function findPhrases<T>(masked: { text: string }, phrases: [string, T][]): { start: number; end: number; value: T }[] {
  const hits: { start: number; end: number; value: T }[] = [];
  const sorted = phrases.filter(([p]) => p && !AMBIGUOUS.has(p)).sort((a, b) => b[0].length - a[0].length);
  for (const [phrase, value] of sorted) {
    for (const m of masked.text.matchAll(word(phrase.toLowerCase()))) {
      const start = m.index;
      const end = start + m[0].length;
      hits.push({ start, end, value });
      masked.text = masked.text.slice(0, start) + "#".repeat(end - start) + masked.text.slice(end);
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}

const placeBySlug = new Map(places.map((p) => [p.slug, p]));
const tagBySlug = new Map(tags.map((t) => [t.slug, t]));

const placePhrases: [string, string][] = places.flatMap((p) =>
  [p.slug.replace(/-/g, " "), p.name, ...p.aliases].map((w) => [w.toLowerCase(), p.slug] as [string, string]),
);
const tagPhrases: [string, string][] = tags.flatMap((t) =>
  [t.label, t.slug.replace(/_/g, " "), ...t.synonyms].map((w) => [w.toLowerCase(), t.slug] as [string, string]),
);

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export function readSearch(input: string): Reading {
  // Lower case only, so every index still points at the same character of what was typed.
  const text = input.toLowerCase();
  const masked = { text };
  const spans: Span[] = [];
  const out: Reading = {
    spans, places: [], excludedPlaces: [], bedrooms: null, guests: null, nights: null, dates: null,
    budget: null, types: [], amenities: [], vibes: [], rules: [], sort: "relevance",
  };

  const take = (re: RegExp) => {
    const m = re.exec(masked.text);
    if (m) masked.text = masked.text.slice(0, m.index) + "#".repeat(m[0].length) + masked.text.slice(m.index + m[0].length);
    return m;
  };

  // Budget first, so "no pass 100k" isn't read as a negation or a count.
  const budgetRe = new RegExp(
    `(?<![a-z0-9])(?:under|below|max|maximum|not more than|no pass|no go pass|less than|at most|within|budget of|budget)\\s+(?:of\\s+)?(₦|n)?\\s?(\\d{1,3}(?:,\\d{3})+|\\d+(?:\\.\\d+)?)\\s?(k|m|million)?(?![a-z0-9])(?!\\s+(?:guests?|people|nights?|bed|room|bath))`,
    "g",
  );
  for (const m of text.matchAll(budgetRe)) {
    const [, symbol, written, unit] = m;
    const n = Number(written!.replace(/,/g, ""));
    if (!symbol && !unit && n < 1000) continue; // "max 4" is a count, not money
    const max = Math.round(unit === "k" ? n * 1_000 : unit === "m" || unit === "million" ? n * 1_000_000 : n);
    const basis = /\b(?:total|for everything|all in|whole (?:trip|stay))\b/.test(text) ? "whole_stay" : "per_night";
    out.budget = { max, basis };
    spans.push({ start: m.index, end: m.index + m[0].length, field: "price", label: `Up to ${naira(max)}${basis === "per_night" ? " a night" : " in total"}` });
    masked.text = masked.text.slice(0, m.index) + "#".repeat(m[0].length) + masked.text.slice(m.index + m[0].length);
    break;
  }

  // Rooms, guests, nights
  const rooms = take(new RegExp(`(?<![a-z0-9])${N}[\\s-]?(?:bedrooms?|beds?|bdrms?|br|rooms?)(?![a-z0-9])`));
  if (rooms) {
    out.bedrooms = toNumber(rooms[1]!);
    spans.push({ start: rooms.index, end: rooms.index + rooms[0].length, field: "rooms", label: `${out.bedrooms}+ bedroom${out.bedrooms === 1 ? "" : "s"}` });
  }
  const guests = take(new RegExp(`(?<![a-z0-9])${N}\\s(?:guests?|people|persons?|pax|of us|adults?)(?![a-z0-9])`));
  if (guests) {
    out.guests = toNumber(guests[1]!);
    spans.push({ start: guests.index, end: guests.index + guests[0].length, field: "guests", label: `${out.guests} guest${out.guests === 1 ? "" : "s"}` });
  }
  const nights = take(new RegExp(`(?<![a-z0-9])${N}\\s(?:nights?|nites?|days)(?![a-z0-9])`));
  if (nights) {
    out.nights = toNumber(nights[1]!);
    spans.push({ start: nights.index, end: nights.index + nights[0].length, field: "nights", label: `${out.nights} night${out.nights === 1 ? "" : "s"}` });
  }
  const when = take(/(?<![a-z0-9])(tonight|tomorrow|tmrw|tmr)(?![a-z0-9])/);
  if (when) {
    out.dates = when[1] === "tonight" ? "tonight" : "tomorrow";
    spans.push({ start: when.index, end: when.index + when[0].length, field: "dates", label: out.dates === "tonight" ? "Tonight" : "From tomorrow" });
  }

  // Places
  for (const hit of findPhrases(masked, placePhrases)) {
    const place = placeBySlug.get(hit.value)!;
    const excluded = negated(text, hit.start);
    if (excluded) {
      if (place.kind !== "landmark" && !out.excludedPlaces.includes(place)) out.excludedPlaces.push(place);
    } else if (!out.places.includes(place)) out.places.push(place);
    spans.push({ start: hit.start, end: hit.end, field: "place", label: `${excluded ? "Not " : place.kind === "landmark" ? "Near " : ""}${place.name}`, excluded });
  }

  // Property types
  for (const hit of findPhrases(masked, TYPE_PHRASES.map(([p, slug, label]) => [p, `${slug}|${label}`] as [string, string]))) {
    const [slug, label] = hit.value.split("|") as [string, string];
    if (!out.types.includes(slug)) out.types.push(slug);
    spans.push({ start: hit.start, end: hit.end, field: "type", label });
  }

  // Amenities (must have) and vibes (used for ranking)
  for (const hit of findPhrases(masked, tagPhrases)) {
    const tag = tagBySlug.get(hit.value)!;
    const excluded = negated(text, hit.start);
    if (!excluded) {
      const list = tag.kind === "amenity" ? out.amenities : out.vibes;
      if (!list.includes(tag.slug)) list.push(tag.slug);
    }
    spans.push({ start: hit.start, end: hit.end, field: tag.kind === "amenity" ? "amenity" : "vibe", label: excluded ? `Skipped: ${tag.label}` : tag.label, excluded });
  }

  // House rules people truly depend on
  const RULES: ["pets" | "events" | "smoking", RegExp, string][] = [
    ["pets", /(?<![a-z0-9])(?:pets?|dogs?|cats?|puppy|puppies|kittens?)(?![a-z0-9])/, "Pets allowed"],
    ["events", /(?<![a-z0-9])(?:party(?! of)|parties|events?|wedding|owambe)(?![a-z0-9])/, "Events allowed"],
    ["smoking", /(?<![a-z0-9])(?:smoking|smokers?|smoke)(?![a-z0-9])/, "Smoking allowed"],
  ];
  for (const [rule, re, label] of RULES) {
    const m = take(re);
    if (m && !negated(text, m.index)) {
      out.rules.push(rule);
      spans.push({ start: m.index, end: m.index + m[0].length, field: "rule", label });
    }
  }

  const sort = take(/(?<![a-z0-9])(cheapest|most expensive)(?![a-z0-9])/);
  if (sort) {
    out.sort = sort[1] === "cheapest" ? "price_low" : "price_high";
    spans.push({ start: sort.index, end: sort.index + sort[0].length, field: "sort", label: sort[1] === "cheapest" ? "Cheapest first" : "Priciest first" });
  }

  spans.sort((a, b) => a.start - b.start);
  return out;
}

/** Whether `area` is `place` or sits inside it (Lekki Phase 1 is in Lekki, which is in Lagos). */
function within(areaSlug: string, place: Place): boolean {
  const target = place.kind === "landmark" ? place.parent : place.slug;
  for (let p = placeBySlug.get(areaSlug); p; p = p.parent ? placeBySlug.get(p.parent) : undefined) {
    if (p.slug === target) return true;
  }
  return false;
}

/** The ordinary search: plain filters over the sample stays, the way Homely's database does it. */
export function findStays(r: Reading): Stay[] {
  const nights = r.nights ?? 1;
  const found = stays.filter(
    (s) =>
      (r.places.length === 0 || r.places.some((p) => within(s.area, p))) &&
      !r.excludedPlaces.some((p) => within(s.area, p)) &&
      (r.bedrooms === null || s.bedrooms >= r.bedrooms) &&
      (r.guests === null || s.guests >= r.guests) &&
      (r.types.length === 0 || r.types.includes(s.type)) &&
      r.amenities.every((a) => s.tags.includes(a)) &&
      r.rules.every((rule) => s[rule]) &&
      (r.budget === null || (r.budget.basis === "per_night" ? s.nightly : s.nightly * nights) <= r.budget.max),
  );
  const vibeScore = (s: Stay) => r.vibes.filter((v) => s.tags.includes(v)).length;
  return found.sort((a, b) =>
    r.sort === "price_low" ? a.nightly - b.nightly : r.sort === "price_high" ? b.nightly - a.nightly : vibeScore(b) - vibeScore(a) || a.nightly - b.nightly,
  );
}

export function placeName(slug: string): string {
  return placeBySlug.get(slug)?.name ?? slug;
}

export { naira };
