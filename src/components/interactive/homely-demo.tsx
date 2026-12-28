"use client";

import { useId, useMemo, useState } from "react";
import { ArrowUpRight, Download } from "@/components/ui/icons";
import { ExternalLink } from "@/components/ui/external-link";
import { stays } from "@/lib/homely-demo/data";
import { findStays, naira, placeName, readSearch, type Field } from "@/lib/homely-demo/parse";
import { cn } from "@/lib/cn";

const EXAMPLES = [
  "I wan stay for Lekki, 2 room, make e no pass 150k",
  "Somewhere in Abuja for 4 people with gen, under 100k",
  "House for my family and my dog, not on the island",
  "Cheapest place on the mainland with wifi",
];

/** Light marker colours, readable with dark text in both themes. */
const FIELD_COLOR: Record<Field, string> = {
  place: "bg-[#b9e0f7]",
  rooms: "bg-[#f6c445]",
  guests: "bg-[#f6c445]",
  nights: "bg-[#ffd8b0]",
  dates: "bg-[#ffd8b0]",
  price: "bg-[#c8f0d4]",
  type: "bg-[#dcd3f8]",
  amenity: "bg-[#f8d3e4]",
  vibe: "bg-[#f8d3e4]",
  rule: "bg-[#dcd3f8]",
  sort: "bg-[#ffd8b0]",
};

const DEMO_URL = "https://homely-demo.vercel.app";
const APK_URL = "https://github.com/haybraham360/Homely/releases/download/android-demo-2/homely-demo.apk";

export function HomelyDemo() {
  const [text, setText] = useState(EXAMPLES[0]!);
  const reading = useMemo(() => readSearch(text), [text]);
  const results = useMemo(() => findStays(reading), [reading]);
  const inputId = useId();

  // The sentence as typed, cut into plain and highlighted pieces.
  const pieces: { text: string; span?: (typeof reading.spans)[number] }[] = [];
  let at = 0;
  for (const span of reading.spans) {
    if (span.start < at) continue;
    if (span.start > at) pieces.push({ text: text.slice(at, span.start) });
    pieces.push({ text: text.slice(span.start, span.end), span });
    at = span.end;
  }
  if (at < text.length) pieces.push({ text: text.slice(at) });

  const understood = reading.spans.length > 0;

  return (
    <div className="brut bg-surface p-5 sm:p-7">
      <label htmlFor={inputId} className="text-label font-bold text-fg uppercase">
        Where do you want to stay?
      </label>
      <input
        id={inputId}
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 160))}
        placeholder="e.g. 2 bedroom in Lekki under 150k"
        autoComplete="off"
        spellCheck={false}
        className="brut-sm mt-2 h-14 w-full bg-bg px-4 text-lg text-fg placeholder:text-fg-subtle focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm text-fg-subtle">Try:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setText(example)}
            aria-pressed={text === example}
            className={cn(
              "border-2 border-ink px-2.5 py-1 text-left text-sm text-fg transition-colors hover:bg-card-yellow",
              text === example ? "bg-card-yellow" : "bg-surface",
            )}
          >
            {example}
          </button>
        ))}
      </div>

      <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <h3 className="text-label font-bold text-fg-subtle uppercase">What Homely understood</h3>
          <p className="mt-2 text-xl leading-[1.9] text-fg" aria-hidden={!understood}>
            {understood
              ? pieces.map((piece, i) =>
                  piece.span ? (
                    <mark
                      key={i}
                      title={piece.span.label}
                      className={cn(
                        "rounded-sm px-1 py-0.5 text-[#141414] [box-decoration-break:clone]",
                        FIELD_COLOR[piece.span.field],
                        piece.span.excluded && "line-through decoration-2",
                      )}
                    >
                      {piece.text}
                    </mark>
                  ) : (
                    <span key={i}>{piece.text}</span>
                  ),
                )
              : <span className="text-fg-subtle">Nothing yet. Try a place, a number of rooms or a budget.</span>}
          </p>
          {understood && (
            <ul aria-label="Search filters" className="mt-4 flex flex-wrap gap-2">
              {reading.spans.map((span) => (
                <li
                  key={`${span.start}-${span.field}`}
                  className={cn("border-2 border-ink px-2 py-0.5 text-sm font-bold text-[#141414]", FIELD_COLOR[span.field])}
                >
                  {span.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-label font-bold text-fg-subtle uppercase">Ordinary search over the sample stays</h3>
          <p aria-live="polite" className="mt-2 font-display text-2xl text-fg">
            {results.length === 0
              ? "No sample stay fits all of that"
              : `${results.length} of ${stays.length} stays fit`}
          </p>
          {results.length === 0 ? (
            <p className="mt-2 text-fg-muted">
              The real app offers to loosen the search, such as raising the budget a little. It never makes a stay up.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {results.slice(0, 3).map((stay) => (
                <li key={stay.title} className="brut-sm flex items-center justify-between gap-3 bg-bg px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-fg">{stay.title}</p>
                    <p className="truncate text-sm text-fg-muted">
                      {placeName(stay.area)} ·{" "}
                      {stay.bedrooms === 0 ? "Studio" : `${stay.bedrooms} bedroom${stay.bedrooms === 1 ? "" : "s"}`} · up to{" "}
                      {stay.guests} guests
                    </p>
                  </div>
                  <p className="shrink-0 text-right font-mono text-sm font-bold text-fg">
                    {naira(stay.nightly)}
                    <span className="block text-xs font-normal text-fg-subtle">a night</span>
                  </p>
                </li>
              ))}
              {results.length > 3 && <li className="text-sm text-fg-subtle">and {results.length - 3} more in the app</li>}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-4 border-t-2 border-dashed border-line-soft pt-5 md:flex-row md:items-center md:justify-between">
        <p className="max-w-prose text-sm text-fg-muted">
          In the app, Claude reads the sentence first. This simpler reader is what takes over when the AI is off or
          slow. Either way, the stays come from a normal database search, so the AI can&rsquo;t invent a stay or a price.
        </p>
        <div className="flex shrink-0 flex-wrap gap-3">
          <ExternalLink
            href={DEMO_URL}
            className="brut-sm brut-press inline-flex h-11 items-center gap-1.5 bg-btn px-4 text-sm font-bold text-btn-fg"
          >
            Open the full demo
            <ArrowUpRight size={15} />
          </ExternalLink>
          <a
            href={APK_URL}
            download
            className="brut-sm brut-press inline-flex h-11 items-center gap-1.5 bg-card-mint px-4 text-sm font-bold text-fg"
          >
            <Download size={15} />
            Android app
          </a>
        </div>
      </div>
    </div>
  );
}
