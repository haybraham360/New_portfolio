import type { StaticImageData } from "next/image";
import imgGenebridge from "@/assets/projects/genebridge.jpg";
import imgFilinglens from "@/assets/projects/filinglens.jpg";
import imgHomely from "@/assets/projects/homely.png";
import imgChakam from "@/assets/projects/chakam.jpg";
import imgImpactlia from "@/assets/projects/impactlia.jpg";
import imgLedgerEval from "@/assets/projects/ledger-eval.jpg";
import imgWellnessWorksCounseling from "@/assets/projects/wellness-works-counseling.jpg";
import imgHeartwoodEddy from "@/assets/projects/heartwood-eddy.jpg";
import imgIntensiveCareCounseling from "@/assets/projects/intensive-care-counseling.jpg";
import imgLoritaLangai from "@/assets/projects/lorita-langai.jpg";
import imgTheBravoBurrito from "@/assets/projects/the-bravo-burrito.jpg";
import type { TechId } from "@/lib/tech";

export type ProjectStatus = "in-progress" | "early-access" | "live";

export type ProjectCategory = "product" | "app" | "website";

export const projectCategories: { id: ProjectCategory; label: string; intro: string }[] = [
  { id: "product", label: "AI products & tools", intro: "My own AI and developer products." },
  { id: "app", label: "Mobile apps", intro: "Apps for iPhone and Android you can try yourself." },
  { id: "website", label: "Websites for businesses", intro: "Client sites I've built for businesses in the US and Lithuania." },
];

export type Project = {
  slug: string;
  name: string;
  category: ProjectCategory;
  /** Screenshot of the project. "browser" draws a browser window around it; "plain" shows it as is. */
  image?: { src: StaticImageData; alt: string; frame: "browser" | "plain"; /** Background behind a "plain" image, to match its edges. */ background?: string };
  /** Live site, when there is one. */
  url?: string;
  /** Public source repository, when there is one. */
  repo?: string;
  /** Direct app download, e.g. an Android APK. */
  download?: { href: string; label: string; detail?: string };
  /** Hostname shown on the card, e.g. "impactlia.com"; or a short subtitle when there is no live site. */
  domain: string;
  status: ProjectStatus;
  /** Short qualifier next to the status, e.g. "Ongoing". Only when accurate. */
  statusNote?: string;
  /** Abraham's role, only when confirmed by the CV or the owner. */
  role?: string;
  period?: string;
  summary: string;
  /** Confirmed technologies only. */
  tech: TechId[];
  details?: { heading: string; items: string[] }[];
  note?: string;
};

export const projects: Project[] = [
  {
    slug: "genebridge",
    image: { src: imgGenebridge, alt: "GeneBridge home page: “Understand your genetic risks. Make informed reproductive decisions.”", frame: "browser" },
    name: "GeneBridge",
    category: "product",
    url: "https://genebridge-nine.vercel.app/",
    domain: "genebridge-nine.vercel.app",
    status: "live",
    role: "Built it",
    period: "2026",
    summary:
      "A privacy-first, bilingual (Arabic and English) platform that helps individuals and couples understand inherited disease risk, explore their reproductive options and connect with genetic counsellors.",
    tech: ["nextjs", "react", "typescript", "tailwind", "supabase", "claude", "vercel", "playwright", "vitest"],
    details: [
      {
        heading: "Key features",
        items: [
          "Plain-language explanations of screening results across recessive, dominant and X-linked conditions.",
          "Couple compatibility view, shown only when both partners consent.",
          "Inheritance simulator and a family-history map to see where conditions appear.",
          "Counsellor booking and referral tracking, plus a portal for clinicians.",
          "Consent controls and an access log; only the interpretation of a result is stored, not raw genetic data.",
        ],
      },
    ],
  },
  {
    slug: "filinglens",
    image: { src: imgFilinglens, alt: "FilingLens home page: “Ask a company anything. Get the receipt.” beside an example answer with its highlighted source", frame: "browser" },
    name: "FilingLens",
    category: "product",
    url: "https://filinglens-two.vercel.app",
    repo: "https://github.com/haybraham360/Filinglens",
    domain: "filinglens-two.vercel.app",
    status: "live",
    role: "Built it",
    period: "2026",
    summary:
      "An AI assistant that reads companies' SEC annual reports (10-K filings) and answers questions in plain English, linking every answer back to the exact passage it came from — and taking every figure from official SEC data, calculated by code rather than by the model.",
    tech: ["python", "fastapi", "postgresql", "pgvector", "claude", "docker", "vercel"],
    details: [
      {
        heading: "What it does",
        items: [
          "Answers questions with sources across 49 annual reports (2020–2026) from Apple, Microsoft, NVIDIA, Amazon, JPMorgan Chase, Coca-Cola and Tesla.",
          "Shows what changed between years, such as how a company's risk factors shifted from one filing to the next.",
          "Gives real financial numbers — revenue, margins, growth — computed by deterministic tools from SEC XBRL data, never generated by the AI.",
        ],
      },
      {
        heading: "How it works",
        items: [
          "Hybrid retrieval: pgvector semantic search plus Postgres full-text search, merged with reciprocal rank fusion.",
          "A tool-calling agent that picks between search, financials, a ratio calculator and year-over-year comparison.",
          "Works without an AI key by quoting exact sentences from the filings; with Claude or a local Ollama model, it writes natural-language answers.",
          "An eval harness built around a hand-verified golden set, measuring retrieval recall, citation validity and correctness.",
        ],
      },
      {
        heading: "Research extension",
        items: [
          "Rebuilding the “Lazy Prices” study (Journal of Finance, 2020) to test whether modern text comparison spots quiet report changes better than older methods, using only information public at the time. The pipeline is built and tested on simulated data; real-market results are not in yet.",
        ],
      },
    ],
  },
  {
    slug: "homely",
    image: { src: imgHomely, alt: "Three Homely screens: the home screen, results for a two-bedroom in Lekki with a pool and 24-hour power, and a stay’s page with its total price", frame: "plain" },
    name: "Homely",
    category: "app",
    url: "https://homely-demo.vercel.app",
    repo: "https://github.com/haybraham360/Homely",
    download: {
      href: "https://github.com/haybraham360/Homely/releases/download/android-demo-2/homely-demo.apk",
      label: "Download for Android",
      detail: "APK, 89 MB",
    },
    domain: "homely-demo.vercel.app",
    status: "live",
    statusNote: "Demo",
    role: "Built it",
    period: "2026",
    summary:
      "An iPhone and Android app for finding a short stay in Nigeria by typing what you want, the way you'd text a friend — in English, Pidgin or a mix. Claude turns the sentence into search filters; a normal database search finds the stays, so the AI can't invent a listing or a price.",
    tech: ["reactnative", "expo", "typescript", "supabase", "postgresql", "claude", "jest", "githubactions"],
    details: [
      {
        heading: "What you can do",
        items: [
          "Search in your own words, see what the app understood, and tap any part of the sentence to correct it; results show as a list or on a map.",
          "See the full price up front, free dates and cancellation rules, then book with the dates held for 15 minutes while you pay.",
          "Open your trip offline, message the host, and cancel with the exact refund shown before you confirm.",
          "Hosts see their bookings and earnings and can block dates.",
        ],
      },
      {
        heading: "How it works",
        items: [
          "If Claude is off or too slow, a simpler built-in reader takes over, so search keeps working.",
          "The database refuses overlapping bookings, even when two people tap at the same moment.",
          "A booking is confirmed only after the server checks with the payment provider (Paystack) and the amount matches; refunds are sent exactly once.",
          "Money is kept in whole kobo and calculated in the database, never in the app.",
          "The exact address and host's phone number appear only after payment, and over 1,500 automated tests run on every change.",
        ],
      },
    ],
    note: "Portfolio demo with 26 sample stays and pretend payments. Tap \u201cTry it as a guest\u201d to look around. The Android app is a test build, not in the Play Store, so Android will ask you to allow the install (Android 7 or newer).",
  },
  {
    slug: "chakam",
    image: { src: imgChakam, alt: "Four Chakam screens: pick who you are, the staff wait for ₦5,000 on a yellow screen, the screen turns green with “Paid”, and the owner’s home shows it too", frame: "plain", background: "#ffd02e" },
    name: "Chakam",
    category: "app",
    url: "https://chakam-demo.vercel.app",
    repo: "https://github.com/haybraham360/Chakam",
    download: {
      href: "https://github.com/haybraham360/Chakam/releases/download/android-demo-1/chakam-demo.apk",
      label: "Download for Android",
      detail: "APK, 118 MB",
    },
    domain: "chakam-demo.vercel.app",
    status: "live",
    statusNote: "Demo",
    role: "Built it",
    period: "2026",
    summary:
      "An Android and web app that tells the person at a Nigerian shop's counter when a bank transfer has really landed. The screen stays yellow until the money arrives, then turns green on every phone in the shop, so nobody hands over goods on the strength of a fake screenshot.",
    tech: ["reactnative", "expo", "typescript", "nodejs", "fastify", "postgresql", "docker", "vitest", "githubactions"],
    details: [
      {
        heading: "What you can do",
        items: [
          "Staff type the amount and show the shop's account number; the screen turns green the moment the money lands, and the owner sees it too.",
          "Handle part payments, and choose the right sale when two customers pay the same amount.",
          "Owners withdraw to their bank, add staff and see a daily report; staff can sell but never see the balance.",
          "On bad internet it shows the last payments it saw, and says so.",
        ],
      },
      {
        heading: "How it works",
        items: [
          "A double-entry ledger where every movement of money adds up to zero; the database refuses any edit or any entry that doesn't balance.",
          "Every request that moves money carries a key, so a retry on a dropped connection never pays twice.",
          "Payment webhooks are saved first and processed by a background job in one transaction, and a nightly check finds any payment that went missing.",
          "A withdrawal with no answer from the bank is never guessed at: it waits, asks again, and is flagged for a person after a day.",
          "521 automated tests, most against a real PostgreSQL database, plus 4 tests that use the app on a virtual Android phone.",
        ],
      },
    ],
    note: "Portfolio demo with pretend money: no sign-up, card or real phone number. Tap \u201cSet up my shop\u201d, then \u201cBe the staff\u201d or \u201cBe the shop owner\u201d; the PIN is 2580. The Android app is not in the Play Store, so Android will ask you to allow the install (Android 7 or newer).",
  },
  {
    slug: "impactlia",
    image: { src: imgImpactlia, alt: "Impactlia home page: “Know what your code changes could affect.” above a dependency map and impact report", frame: "browser" },
    name: "Impactlia",
    category: "product",
    url: "https://impactlia.com",
    repo: "https://github.com/haybraham360/Impactlia",
    domain: "impactlia.com",
    status: "early-access",
    role: "Founder · product & engineering",
    period: "2026 – present",
    summary:
      "My own startup: a developer tool that shows what a pull request could affect before it's merged — the files it may touch, why they're connected, and what's worth testing.",
    tech: ["typescript", "javascript", "supabase"],
    details: [
      {
        heading: "Available in early access",
        items: [
          "Add a public GitHub repository by URL and Impactlia maps the imports between its TypeScript and JavaScript files.",
          "Pick a pull request to trace that map outward from each changed file and list potentially affected files, with the import path that explains each one.",
          "An explainable risk level built from named signals, plus suggested checks with the reason for each.",
          "On request, an AI explanation of a file or folder, clearly labelled as interpretation rather than analysis.",
        ],
      },
      {
        heading: "Not available yet",
        items: ["Private repositories."],
      },
    ],
  },
  {
    slug: "ledger-eval",
    image: { src: imgLedgerEval, alt: "Ledger-Eval home page: “Can AI be trusted with your money?” with the test in numbers", frame: "browser" },
    name: "Ledger-Eval",
    category: "product",
    url: "https://ledger-eval.vercel.app/",
    repo: "https://github.com/haybraham360/Eval_FinanceSolution",
    domain: "ledger-eval.vercel.app",
    status: "live",
    role: "Built it",
    period: "2026",
    summary:
      "An evaluation framework I built to test how reliable AI models are with money — real financial-engineering and Nigerian tax problems, with every answer graded by code instead of by another AI.",
    tech: ["react", "evals"],
    details: [
      {
        heading: "What it tests",
        items: [
          "Financial engineering: payouts, webhooks, FX refunds, wallet repair and settlement reconciliation, where one slip can pay someone twice.",
          "PostgreSQL reliability: concurrency, locks, isolation levels, and how money and time zones are handled.",
          "Nigerian tax compliance: applying the Nigeria Tax Act 2025 without being given the law, including rules that override other rules.",
        ],
      },
      {
        heading: "How it works",
        items: [
          "Each of the 12 core tasks is written like a work ticket at a payments company; models answer with no tools and no second attempts.",
          "Programmatic checkers mark every answer item by item, and are themselves tested against deliberately wrong answers.",
          "A public explorer shows tasks, scores and real graded mistakes, read straight from the committed state of the GitHub repo.",
        ],
      },
    ],
  },
  {
    slug: "wellness-works-counseling",
    image: { src: imgWellnessWorksCounseling, alt: "Wellness Works Counseling home page with a family outdoors and a “Get matched to a therapist” button", frame: "browser" },
    name: "Wellness Works Counseling",
    category: "website",
    url: "https://wellnessworkscounseling.com/",
    domain: "wellnessworkscounseling.com",
    status: "live",
    statusNote: "Ongoing",
    role: "Full-Stack Web Developer & Digital Product Manager",
    period: "2025 – present",
    summary:
      "Website for a Pennsylvania counselling practice offering virtual and in-person therapy, with therapist matching, profiles and online booking.",
    tech: [],
    details: [
      {
        heading: "What I worked on",
        items: [
          "Site design, UI/UX and overall architecture.",
          "Therapist profile pages with booking flows for individual practitioners.",
          "Appointment scheduling and calendar management.",
          "Payment gateway integration for client payments.",
          "Performance and responsiveness across mobile and desktop, plus ongoing improvements.",
        ],
      },
    ],
  },
  {
    slug: "heartwood-eddy",
    image: { src: imgHeartwoodEddy, alt: "Heartwood Eddy home page: “Steady teams. Healthy workplaces.” over a wood-grain background", frame: "browser" },
    name: "Heartwood Eddy",
    category: "website",
    url: "https://heartwoodeddy.com/",
    domain: "heartwoodeddy.com",
    status: "live",
    role: "Built the website",
    period: "2026",
    summary:
      "Website for a Pennsylvania trauma-informed consulting practice that helps schools, healthcare teams and nonprofits lead well, reduce conflict and keep their staff.",
    tech: ["wordpress"],
  },
  {
    slug: "intensive-care-counseling",
    image: { src: imgIntensiveCareCounseling, alt: "Intensive Care Counseling home page: “When relationship stress starts affecting everything else”", frame: "browser" },
    name: "Intensive Care Counseling",
    category: "website",
    url: "https://intensivecarecounseling.com/",
    domain: "intensivecarecounseling.com",
    status: "live",
    role: "Built the website",
    summary:
      "Website for a Pennsylvania couples-counselling practice: its approach, team, intensives, webinars, retreats and blog.",
    tech: ["wordpress"],
  },
  {
    slug: "lorita-langai",
    image: { src: imgLoritaLangai, alt: "Lorita Langai home page in Lithuanian, with a before-and-after photo of a cracked window", frame: "browser" },
    name: "Lorita Langai",
    category: "website",
    url: "https://lorita-langai.lt/",
    domain: "lorita-langai.lt",
    status: "live",
    summary:
      "Website for a Lithuanian window-repair business that replaces just the glass unit, not the whole window.",
    tech: [],
    note: "Site is in Lithuanian",
  },
  {
    slug: "the-bravo-burrito",
    image: { src: imgTheBravoBurrito, alt: "The Bravo Burrito home page, introducing its Tex-Mex food", frame: "browser" },
    name: "The Bravo Burrito",
    category: "website",
    url: "https://thebravoburrito.com/",
    domain: "thebravoburrito.com",
    status: "live",
    role: "Built the store · with Astro Digital",
    summary:
      "Online ordering store for a Tex-Mex restaurant in Petersburg, Virginia — browse the menu, add to cart and check out for pickup or delivery.",
    tech: ["shopify"],
  },
];
