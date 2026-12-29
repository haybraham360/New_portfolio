import { profile } from "./profile";

export type Stat = {
  value: number;
  /** Shown after the number, e.g. "+". */
  suffix?: string;
  label: string;
  /** The project the figure comes from; the tile links to its card. */
  project?: string;
};

// Every figure here is checkable: Homely's and Chakam's READMEs, FilingLens's corpus, Ledger-Eval's published test run;
// the projects total is the owner's own count, including work not shown on this site.
export const stats: Stat[] = [
  { value: 1500, suffix: "+", label: "automated tests run on every change to Homely", project: "homely" },
  { value: 521, label: "automated tests on Chakam, most against a real database", project: "chakam" },
  { value: 49, label: "SEC annual reports FilingLens answers from, with sources", project: "filinglens" },
  { value: 2061, label: "AI answer checks graded by code, not by another AI", project: "ledger-eval" },
  { value: profile.projectsShipped, suffix: "+", label: "projects shipped, from AI products to client sites" },
];
