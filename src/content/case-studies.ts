// Full project pages (/projects/[slug]). Everything here comes from the project's own repo:
// its README, docs and decision log. Keep claims to what those say.

export type FlowStep = { title: string; body: string };

export type CaseStudy = {
  /** Matches a slug in projects.ts. */
  slug: string;
  tagline: string;
  intro: string;
  /** Short facts shown beside the intro. */
  facts: { label: string; value: string }[];
  stats: { value: string; label: string }[];
  problem: { heading: string; body: string[] };
  flows: { heading: string; intro?: string; steps: FlowStep[] }[];
  /** Shown as cards: what it guarantees, and how. */
  guarantees: { heading: string; items: FlowStep[] };
  decisions: { choice: string; why: string; insteadOf: string }[];
  /** Honest limits and what comes next. */
  next: { heading: string; items: string[] };
  /** Show an in-browser demo on this page. */
  demo?: "homely" | "chakam";
  /** Links to the project's own write-ups. */
  docs: { label: string; href: string }[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "homely",
    tagline: "Find a short stay in Nigeria by saying what you want.",
    intro:
      "Most booking apps make you tick boxes. In Homely you type a sentence the way you'd text a friend, in English, Pidgin or a mix, and it works out the place, dates, budget and must-haves. It shows what it understood, and you can tap any part to correct it.",
    facts: [
      { label: "Role", value: "Designed and built it, end to end" },
      { label: "Year", value: "2026" },
      { label: "Platforms", value: "iPhone, Android and web" },
      { label: "Tested on", value: "An iPhone and a Samsung Galaxy S21 Ultra" },
    ],
    stats: [
      { value: "1,500+", label: "automated tests on every change" },
      { value: "26", label: "sample stays, with free photos" },
      { value: "52", label: "Nigerian places and landmarks it knows" },
      { value: "15 min", label: "dates held while you pay" },
    ],
    problem: {
      heading: "The problem",
      body: [
        "Filter screens make people translate what they want into checkboxes. Many people would rather just say it: “I wan stay for Lekki, 2 room, make e no pass 100k.”",
        "Putting AI in a booking app brings its own risk. A chatbot that recommends stays can invent a listing, a price or a free date, and a booking app that handles money can't afford any of those.",
      ],
    },
    flows: [
      {
        heading: "How search works",
        intro: "The AI only reads the sentence. It never picks the stays.",
        steps: [
          { title: "You type a sentence", body: "In English, Pidgin or a mix. Up to 300 characters." },
          { title: "Claude turns it into filters", body: "Place, dates, guests, rooms, budget and must-haves, in a fixed format the server checks." },
          { title: "A simple reader stands by", body: "If Claude is off, too slow or over the daily limit, a rule-based reader takes over, so search keeps working." },
          { title: "The database finds the stays", body: "An ordinary SQL search over real listings. Nothing in the results can be made up." },
          { title: "You see what it understood", body: "The sentence comes back with each part highlighted. Tap one to change it." },
        ],
      },
      {
        heading: "How a booking works",
        intro: "Coming back from the payment page proves nothing on its own.",
        steps: [
          { title: "Pick your dates", body: "The full price, with every fee, is shown from the start." },
          { title: "Dates are held for 15 minutes", body: "The database refuses any overlapping booking, even when two people tap at the same moment." },
          { title: "Pay with Paystack", body: "Built for naira cards, bank transfers and USSD. The online demo uses pretend payments." },
          { title: "The server checks the payment", body: "It asks the payment company directly and confirms the booking only if the amount matches." },
          { title: "Your trip opens", body: "The exact address and the host's phone number appear only now, and work offline." },
        ],
      },
    ],
    guarantees: {
      heading: "What makes it trustworthy",
      items: [
        { title: "Two people can't book the same night", body: "The database itself refuses overlapping bookings, and the tests try exactly that race." },
        { title: "Money is never rounded by accident", body: "Every amount is a whole number of kobo, worked out in the database, never in the app." },
        { title: "Refunds are sent once", body: "Even if an answer from the payment company gets lost on the way and the request is retried." },
        { title: "Private things stay private", body: "Until a stay is paid for, the map shows an approximate spot, and one host's stays in one building share a single pin." },
        { title: "Made for real networks", body: "Trips open offline, unsent messages wait and go by themselves, and every screen says when the connection drops." },
        { title: "Abuse is limited", body: "Searches go through the server so they can be rate-limited, and crash reports are capped, because anyone can send one." },
      ],
    },
    decisions: [
      { choice: "Claude fills in filters, SQL finds stays", why: "Nothing can be made up, and it's easy to test", insteadOf: "A chatbot that recommends stays" },
      { choice: "Fixed tags and text matching", why: "A clear reason for every match; enough for hundreds of stays", insteadOf: "Vector search" },
      { choice: "Claude Haiku 5.5", why: "The cheapest current model, and it guarantees the answer format", insteadOf: "A larger model" },
      { choice: "Expo and React Native", why: "One codebase for iPhone, Android and the web", insteadOf: "Swift and Kotlin, or Flutter" },
      { choice: "Supabase", why: "Database, sign-in, live chat and server functions in one place", insteadOf: "Firebase or a custom server" },
      { choice: "MapLibre with OpenFreeMap on Android", why: "No key, account or card needed, and no crash without one", insteadOf: "Google Maps" },
    ],
    next: {
      heading: "Limits and next steps",
      items: [
        "It's a portfolio project: the 26 stays are samples, and the online demo uses pretend payments kept apart from real money.",
        "A real launch would need real listings and live Paystack payments. Taking money for invented stays would be fraud, so samples are switched off in production.",
        "Hosts can reply, see bookings and block dates, but can't create stays yet; stays are loaded in by the team.",
        "The Android app is a test build outside the Play Store. Every build is opened on an emulator before it's published.",
      ],
    },
    demo: "homely",
    docs: [
      { label: "How search works", href: "https://github.com/haybraham360/Homely/blob/main/docs/03-search.md" },
      { label: "Bookings and payments", href: "https://github.com/haybraham360/Homely/blob/main/docs/08-bookings-payments.md" },
      { label: "Security and privacy", href: "https://github.com/haybraham360/Homely/blob/main/docs/10-security-privacy.md" },
      { label: "Decision log", href: "https://github.com/haybraham360/Homely/blob/main/docs/13-decisions.md" },
    ],
  },
  {
    slug: "chakam",
    tagline: "Has the money really landed? Chakam tells the counter, in seconds.",
    intro:
      "In a small Nigerian shop, the bank alert goes to the owner's phone, not to the person at the counter. Chakam gives the shop its own account number for customers to pay into. The counter screen stays yellow until a transfer really lands, then turns green on every phone in the shop, including the owner's, wherever they are.",
    facts: [
      { label: "Role", value: "Designed and built it, end to end" },
      { label: "Year", value: "2026" },
      { label: "Platforms", value: "Android and web (iPhone in the browser)" },
      { label: "Hosting", value: "App on Vercel; API and database on Railway" },
    ],
    stats: [
      { value: "521", label: "automated tests, most on a real PostgreSQL" },
      { value: "4", label: "tests that use the app on a virtual Android phone" },
      { value: "3", label: "places a repeated payment is stopped" },
      { value: "₦0", label: "what every ledger entry must add up to" },
    ],
    problem: {
      heading: "The problem",
      body: [
        "A customer buys rice and says, “I've sent the ₦5,000.” Has it arrived? The bank alert goes to the owner, who is at home. The sales girl at the counter can't see it, so she calls the owner, or trusts a screenshot that could be fake, while the queue grows.",
        "Fixing that means software that holds money for other people, where a dropped connection, a repeated message or a silent bank can each pay someone twice or lose a payment. It has to be right every time, not most of the time.",
      ],
    },
    flows: [
      {
        heading: "A sale at the counter",
        intro: "Staff never see how much money the shop has. Only the owner can see that, or take money out.",
        steps: [
          { title: "Type the amount", body: "The sales girl types ₦5,000 and shows the customer the shop's account number." },
          { title: "The screen is yellow", body: "“No money yet. Don't hand over the goods.”" },
          { title: "The customer pays", body: "From any bank or app, into the shop's own account number." },
          { title: "The screen turns green", body: "“Paid. You can hand over the goods.” A receipt can be shared." },
          { title: "The owner sees it too", body: "On their own phone, wherever they are, along with the day's total." },
        ],
      },
      {
        heading: "What happens to a ₦5,000 transfer",
        intro: "The server decides what is true, not the phone.",
        steps: [
          { title: "A signed webhook arrives", body: "The API checks the signature against the exact bytes, saves the message and answers at once." },
          { title: "A background job picks it up", body: "If the server dies halfway, the message is still saved, and a check every minute finishes it." },
          { title: "One database transaction", body: "The payment is saved, matched to a sale and posted to the ledger: all of it happens, or none of it." },
          { title: "Then the phones are told", body: "Only after that has committed does a live update go out over a WebSocket." },
          { title: "The screen turns green", body: "Each phone asks the API what is true, and shows it." },
        ],
      },
    ],
    guarantees: {
      heading: "What makes it trustworthy",
      items: [
        { title: "The books can't be rubbed out", body: "Database triggers refuse any change to a ledger entry and any transaction that doesn't balance, and the API's database user can't alter those tables." },
        { title: "Asking twice does it once", body: "Every request that moves money carries a key. A retry after a dropped connection gets the first answer, never a second payment." },
        { title: "A payment is counted once", body: "The webhook, the payment and the ledger transaction each have a reference that can only be used once." },
        { title: "No answer is not a “no”", body: "A withdrawal is saved before the bank is called. With no answer it waits and asks again, and is flagged for a person after a day." },
        { title: "Missing payments are found", body: "Every night a job compares the provider's list with ours, and the admin page can recover anything that went missing." },
        { title: "Made for bad internet", body: "The app shows the last payments it saw and says so, and money is always a whole number of kobo." },
      ],
    },
    decisions: [
      { choice: "A double-entry ledger", why: "Every movement adds up to zero, and a saved balance can always be checked against the entries", insteadOf: "A balance column" },
      { choice: "An idempotency key on every money request", why: "The phone can't know if a request worked when the internet drops, so retrying must be safe", insteadOf: "Hoping requests aren't repeated" },
      { choice: "Save the webhook first, process it later", why: "Webhooks arrive twice, late, out of order or never; nothing is lost if the server dies", insteadOf: "Doing all the work inside the webhook" },
      { choice: "Ask the bank again, never guess", why: "Giving money back after a timeout could pay it twice", insteadOf: "Treating a timeout as a failure" },
      { choice: "Match by amount, and ask when unsure", why: "The sender's name proves nothing; a wrong guess hands goods to someone who hasn't paid", insteadOf: "Guessing the sale" },
      { choice: "Background jobs in PostgreSQL (pg-boss)", why: "Jobs live in the same database as the money, with no extra service to run", insteadOf: "A separate queue service" },
    ],
    next: {
      heading: "Limits and next steps",
      items: [
        "All the money is pretend. A simulator stands in for the payment provider: it creates account numbers, sends signed webhooks, and pays out, fails, reverses or goes silent.",
        "Only three made-up BVNs are accepted for identity checks, so nobody can enter a real one, and no text messages are sent.",
        "Real use would need a licence or a licensed partner first, then a real payment provider and identity service behind the same interfaces the simulator uses.",
        "To grow past one server, live updates would need to be shared between servers, and the busiest ledger account would be split into several.",
      ],
    },
    demo: "chakam",
    docs: [
      { label: "README", href: "https://github.com/haybraham360/Chakam#readme" },
      { label: "The ledger", href: "https://github.com/haybraham360/Chakam/blob/main/apps/api/src/ledger/postTransaction.ts" },
      { label: "Idempotency keys", href: "https://github.com/haybraham360/Chakam/blob/main/apps/api/src/db/idempotency.ts" },
      { label: "Webhooks", href: "https://github.com/haybraham360/Chakam/blob/main/apps/api/src/modules/payments/webhooks.ts" },
      { label: "Withdrawals", href: "https://github.com/haybraham360/Chakam/blob/main/apps/api/src/modules/withdrawals/payouts.ts" },
    ],
  },
  {
    slug: "filinglens",
    tagline: "Ask a company anything. Get the receipt.",
    intro:
      "FilingLens reads companies' SEC annual reports (10-K filings) and answers questions in plain English. Every answer links to the exact passage it came from, and every figure comes from official SEC data, calculated by code rather than by the AI.",
    facts: [
      { label: "Role", value: "Designed and built it, end to end" },
      { label: "Year", value: "2026" },
      { label: "Covers", value: "Apple, Microsoft, NVIDIA, Amazon, JPMorgan Chase, Coca-Cola, Tesla" },
      { label: "Hosting", value: "Vercel and Neon Postgres" },
    ],
    stats: [
      { value: "49", label: "annual reports, 2020 to 2026" },
      { value: "7", label: "companies covered" },
      { value: "4", label: "tools the assistant can choose from" },
      { value: "6", label: "steps at most per answer, each one traced" },
    ],
    problem: {
      heading: "The problem",
      body: [
        "Annual reports often run past 100 pages. Finding one fact, or working out what changed since last year, can take hours.",
        "Chat assistants make this look easy, but they can quote passages that aren't there and do arithmetic that's slightly wrong. In finance, an answer you can't check isn't worth much.",
      ],
    },
    flows: [
      {
        heading: "How it works",
        steps: [
          { title: "Download", body: "Filings and structured financial data (XBRL) come free from the SEC's EDGAR system." },
          { title: "Split up", body: "Each filing is cut into its sections, such as Risk Factors and Management's Discussion, then into small passages." },
          { title: "Search", body: "Meaning-based search (pgvector) and keyword search (Postgres full text) run together and are merged with reciprocal rank fusion." },
          { title: "Answer", body: "A tool-calling assistant picks what it needs and writes a short answer that cites its sources." },
          { title: "Check", body: "Every quote is matched against its source, and any number not found in a tool result is flagged." },
        ],
      },
      {
        heading: "The assistant's tools",
        intro: "Claude plans its own tool calls, up to 6 steps, with a 20-second limit on each tool.",
        steps: [
          { title: "search_filings", body: "Finds the passages that answer the question, filtered by company, year and section." },
          { title: "compare_sections", body: "Shows what changed in a section between two years, such as new or removed risk factors." },
          { title: "get_financials", body: "Reads revenue, margins and other figures straight from SEC data." },
          { title: "compute_ratio", body: "Works out growth rates and ratios in code, so no arithmetic is left to the model." },
        ],
      },
    ],
    guarantees: {
      heading: "What makes it trustworthy",
      items: [
        { title: "A source for every answer", body: "Answers cite passages by handle, and a quote counts only if it's found in its cited source." },
        { title: "No AI arithmetic", body: "A guard flags any number in an answer that no tool result supports, after allowing for rounding and units." },
        { title: "Works without an AI key", body: "With no key, answers are built from exact sentences quoted from the filings, so the app still works." },
        { title: "Runs on a local model too", body: "With Ollama, a small local model writes the answer, and it falls back to quotes if its citations don't check out." },
        { title: "Costs are capped", body: "Every model call is logged with the model actually served, tokens, latency and cost, and a daily spend cap is checked first." },
        { title: "Measured, not guessed", body: "An eval harness scores recall, citation validity, correctness and refusals against a hand-verified question set." },
      ],
    },
    decisions: [
      { choice: "Hybrid search with rank fusion", why: "Pure vector search misses exact terms such as “goodwill impairment” or “Item 7A”", insteadOf: "Vector search alone" },
      { choice: "Fusion in plain Postgres", why: "One database to run; no separate search engine to host", insteadOf: "Elasticsearch or a vector database" },
      { choice: "Figures from SEC XBRL data", why: "Official numbers, calculated by code, so they can't be invented", insteadOf: "Letting the model read numbers from text" },
      { choice: "A rule-based router without Claude", why: "Small local models are unreliable at planning tool calls", insteadOf: "Letting every model plan" },
      { choice: "Hand-verified golden questions", why: "Only checked cases are scored; comparisons are paired with a 95% confidence interval", insteadOf: "Scoring against AI-drafted answers" },
      { choice: "An AI judge checked against people", why: "The judge's scores are compared with 30 blind human labels before they're trusted", insteadOf: "Trusting the judge as is" },
    ],
    next: {
      heading: "Research extension and next steps",
      items: [
        "Rebuilding the “Lazy Prices” study (Journal of Finance, 2020): do quiet changes in annual reports predict weaker stock returns, and does modern text comparison spot them better than older methods?",
        "The research pipeline uses only information public at the time, so there's no peeking into the future. It's built and tested on simulated data; real-market results aren't in yet.",
        "Published eval reports comparing plain, hybrid and reranked search are the next milestone.",
      ],
    },
    docs: [
      { label: "README", href: "https://github.com/haybraham360/Filinglens#readme" },
      { label: "Search design", href: "https://github.com/haybraham360/Filinglens/blob/main/specs/03-retrieval-and-rag.md" },
      { label: "Assistant and tools", href: "https://github.com/haybraham360/Filinglens/blob/main/specs/04-agent-and-tools.md" },
      { label: "How it's measured", href: "https://github.com/haybraham360/Filinglens/blob/main/evals/README.md" },
      { label: "Research report", href: "https://github.com/haybraham360/Filinglens/blob/main/research_report.md" },
    ],
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
