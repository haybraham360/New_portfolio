"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ChakamDemo } from "@/components/interactive/chakam-demo";
import { HomelyDemo } from "@/components/interactive/homely-demo";
import { cn } from "@/lib/cn";

const TABS = [
  {
    id: "homely",
    name: "Homely",
    hook: "Search like you text",
    intro:
      "Homely finds a short stay in Nigeria from a sentence, in English, Pidgin or a mix. Type one below. This is a small version of the app’s own reader.",
  },
  {
    id: "chakam",
    name: "Chakam",
    hook: "Has the money landed?",
    intro:
      "Chakam tells the person at a shop’s counter when a bank transfer has really landed. Make a sale, pay it as the customer, and see what the server does.",
  },
] as const;

/** Homely and Chakam demos, one at a time, so the homepage stays short. */
export function AppDemos() {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent) {
    const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!move) return;
    e.preventDefault();
    const next = (active + move + TABS.length) % TABS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  const tab = TABS[active]!;
  return (
    <div>
      <div role="tablist" aria-label="Pick an app to try" className="flex flex-wrap gap-3" onKeyDown={onKeyDown}>
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            id={`${base}-tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${base}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn(
              "brut-sm brut-press px-4 py-2.5 text-left",
              i === active ? "bg-card-yellow" : "bg-surface hover:bg-surface-muted",
            )}
          >
            <span className="block font-display text-lg leading-tight text-fg">{t.name}</span>
            <span className="block text-sm text-fg-muted">{t.hook}</span>
          </button>
        ))}
      </div>
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${tab.id}`} className="mt-6">
        <p className="mb-5 max-w-prose text-fg-muted">{tab.intro}</p>
        {tab.id === "homely" ? <HomelyDemo /> : <ChakamDemo />}
      </div>
    </div>
  );
}
