"use client";

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ArrowUpRight, Check, Download } from "@/components/ui/icons";
import { ExternalLink } from "@/components/ui/external-link";
import {
  customerPays,
  emptyShop,
  LARGEST_SALE,
  leftToPay,
  ledgerSum,
  linkPayment,
  naira,
  readAmount,
  receiveWebhook,
  setStatus,
  shopBalance,
  SMALLEST_SALE,
  startSale,
  type LogLine,
  type Shop,
} from "@/lib/chakam-demo/shop";
import { cn } from "@/lib/cn";

const DEMO_URL = "https://chakam-demo.vercel.app";
const APK_URL = "https://github.com/haybraham360/Chakam/releases/download/android-demo-1/chakam-demo.apk";

const ACCOUNT = "9090 134 803";
const SHOP_NAME = "Mama Chidi Provisions";
const SENDERS = ["Tunde Bakare, OPay", "Ngozi Eze, Kuda", "Aisha Bello, GTBank", "Emeka Obi, Moniepoint"];
const QUICK = [500_000, 1_250_000, 3_000_000];

// The app's own colours.
const YELLOW = "bg-[#ffd02e]";
const GREEN = "bg-[#3de38a]";
const DARK = "bg-[#0d0d0f]";

const lagosTime = () =>
  new Date().toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" });

export function ChakamDemo() {
  const [shop, setShop] = useState<Shop>(emptyShop);
  const [currentId, setCurrentId] = useState<number>();
  const [amountText, setAmountText] = useState("5,000");
  const amountId = useId();
  const logRef = useRef<HTMLOListElement>(null);

  // Newest lines are at the bottom; keep them in view.
  useEffect(() => {
    const list = logRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [shop.log.length]);

  const current = shop.sales.find((s) => s.id === currentId);
  const unmatched = shop.payments.find((p) => p.saleId === undefined);
  const lastPayment = shop.payments[0];
  const amount = readAmount(amountText);
  const amountProblem =
    amount === undefined
      ? "Type an amount in naira"
      : amount < SMALLEST_SALE
        ? `The smallest sale is ${naira(SMALLEST_SALE)}`
        : amount > LARGEST_SALE
          ? `The largest sale is ${naira(LARGEST_SALE)}`
          : undefined;

  const pay = (kobo: number) =>
    setShop((s) => customerPays(s, kobo, SENDERS[s.payments.length % SENDERS.length]!, lagosTime()));

  const receivedToday = shop.payments.reduce((sum, p) => sum + p.amountKobo, 0);
  const balance = shopBalance(shop.ledger);
  const debits = shop.ledger.filter((e) => e.side === "debit").reduce((sum, e) => sum + e.amountKobo, 0);

  // ---- The counter phone (staff) ----
  let counter: ReactNode;
  let counterTone = DARK;
  let counterStatus = "Ready for a new sale";

  if (!current || current.status === "cancelled") {
    counter = (
      <form
        className="flex h-full flex-col text-[#f4f1ea]"
        onSubmit={(e) => {
          e.preventDefault();
          if (amount === undefined || amountProblem) return;
          const id = shop.nextSale;
          setShop((s) => startSale(s, amount));
          setCurrentId(id);
        }}
      >
        <p className="text-center text-sm font-bold">New sale</p>
        <label htmlFor={amountId} className="mt-8 text-center text-sm text-[#b8b4ab]">
          How much is it?
        </label>
        <div className="mt-2 flex items-center justify-center font-display text-4xl">
          <span aria-hidden="true">₦</span>
          <input
            id={amountId}
            value={amountText}
            onChange={(e) => setAmountText(e.target.value.slice(0, 12))}
            inputMode="decimal"
            autoComplete="off"
            aria-describedby={`${amountId}-hint`}
            className="w-[7ch] border-b-2 border-[#3a3a40] bg-transparent text-center focus:border-[#ffd02e] focus:outline-none"
          />
        </div>
        <p id={`${amountId}-hint`} className={cn("mt-2 min-h-5 text-center text-xs", amountProblem ? "text-[#ff9b8a]" : "text-[#b8b4ab]")}>
          {amountProblem ?? "Staff never see the shop’s balance"}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {QUICK.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setAmountText((k / 100).toLocaleString("en-NG"))}
              className="rounded-full bg-[#202026] px-3 py-1 text-xs font-bold hover:bg-[#2c2c33]"
            >
              {naira(k)}
            </button>
          ))}
        </div>
        <div className="mt-auto pt-6">
          <PhoneButton tone="yellow" type="submit" disabled={!!amountProblem}>
            Wait for payment
          </PhoneButton>
        </div>
      </form>
    );
  } else if (current.status === "paid" || current.status === "accepted_short") {
    counterTone = GREEN;
    counterStatus = `Paid. Sale ${current.id}, ${naira(current.receivedKobo)}. You can hand over the goods.`;
    const last = shop.payments.find((p) => p.saleId === current.id);
    counter = (
      <div className="flex h-full flex-col items-center text-center text-[#0d0d0f]">
        <p className="text-sm font-bold">Sale #{current.id}</p>
        <span className="mt-8 flex size-20 items-center justify-center rounded-full bg-[#0d0d0f] text-[#3de38a]">
          <Check size={40} strokeWidth={3} />
        </span>
        <p className="mt-4 font-display text-5xl">Paid</p>
        <p className="mt-1 font-display text-3xl">{naira(current.receivedKobo)}</p>
        {current.status === "accepted_short" && (
          <p className="mt-1 text-xs font-bold">Accepted as full payment of {naira(current.amountKobo)}</p>
        )}
        {last && <p className="mt-3 text-sm font-bold">From {last.sender}, {last.time}</p>}
        <p className="mt-3 font-bold">You can hand over the goods.</p>
        <div className="mt-auto w-full pt-6">
          <PhoneButton tone="dark" onClick={() => setCurrentId(undefined)}>
            Next sale
          </PhoneButton>
        </div>
      </div>
    );
  } else {
    const left = leftToPay(current);
    const part = current.status === "part_paid";
    counterTone = YELLOW;
    counterStatus = part
      ? `${naira(left)} still to come. Don’t hand over the goods.`
      : `No money yet. Ask the customer to send ${naira(left)}.`;
    counter = (
      <div className="flex h-full flex-col items-center text-center text-[#0d0d0f]">
        <p className="text-sm font-bold">Sale #{current.id}</p>
        <p className="mt-5 text-sm font-bold">{part ? "Ask the customer to send the rest" : "Ask the customer to send"}</p>
        <p className="mt-1 font-display text-4xl">{naira(left)}</p>
        <div className={cn("mt-4 w-full rounded-2xl px-3 py-3 text-[#f4f1ea]", DARK)}>
          <p className="text-xs">to this account</p>
          <p className="font-display text-2xl tracking-wide">{ACCOUNT}</p>
          <p className="text-xs font-bold">Test Bank, {SHOP_NAME}</p>
        </div>
        {part ? (
          <>
            <p className="mt-4 text-sm font-bold">
              {naira(current.receivedKobo)} of {naira(current.amountKobo)} has landed
            </p>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#0d0d0f]/15" aria-hidden="true">
              <div className="h-full bg-[#0d0d0f]" style={{ width: `${(current.receivedKobo / current.amountKobo) * 100}%` }} />
            </div>
          </>
        ) : (
          <>
            <p className="mt-4 font-display text-lg">No money yet</p>
            <p className="text-xs font-bold">Don’t hand over the goods. This screen turns green when it lands.</p>
          </>
        )}
        <div className="mt-auto w-full space-y-1.5 pt-5">
          {unmatched ? (
            <PhoneButton tone="dark" onClick={() => setShop((s) => linkPayment(s, unmatched.reference, current.id))}>
              Check {naira(unmatched.amountKobo)} from {unmatched.sender.split(",")[0]}
            </PhoneButton>
          ) : (
            <>
              <PhoneButton tone="dark" onClick={() => pay(left)}>
                Demo: customer pays
              </PhoneButton>
              <PhoneButton tone="text" onClick={() => pay(Math.ceil((left * 0.6) / 100) * 100)}>
                Demo: pay only part
              </PhoneButton>
            </>
          )}
          {part ? (
            <PhoneButton
              tone="text"
              onClick={() =>
                setShop((s) =>
                  setStatus(s, current.id, "accepted_short", `Staff accepted ${naira(current.receivedKobo)} as full payment for sale #${current.id}. The owner can see who`),
                )
              }
            >
              Accept {naira(current.receivedKobo)} as full payment
            </PhoneButton>
          ) : (
            <PhoneButton
              tone="text"
              onClick={() => {
                setShop((s) => setStatus(s, current.id, "cancelled", `Sale #${current.id} cancelled`));
                setCurrentId(undefined);
              }}
            >
              Cancel sale
            </PhoneButton>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="brut bg-surface p-5 sm:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)]">
        <Phone label="Counter (staff)" tone={counterTone}>
          <p className="sr-only" aria-live="polite">
            {counterStatus}
          </p>
          {counter}
        </Phone>

        <Phone label="Owner, at home" tone="bg-[linear-gradient(170deg,#c2185b_0%,#5b1238_45%,#0d0d0f_80%)]">
          <div className="flex h-full flex-col text-[#f4f1ea]">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#ffd02e] font-display text-sm text-[#0d0d0f]">M</span>
              <p className="truncate text-sm font-bold">{SHOP_NAME}</p>
            </div>
            <p className="mt-6 text-center text-sm font-bold">Received today</p>
            <p aria-live="polite" className="text-center font-display text-4xl">
              {naira(receivedToday)}
            </p>
            <p className="text-center text-sm">
              {shop.payments.length} payment{shop.payments.length === 1 ? "" : "s"}
            </p>
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#202026] px-3.5 py-2.5 text-sm">
              <span className="text-[#b8b4ab]">Ready to withdraw</span>
              <span className="font-display">{naira(balance)}</span>
            </div>
            <ul className="mt-3 space-y-2">
              {shop.payments.length === 0 && <li className="py-3 text-center text-xs text-[#b8b4ab]">Payments show up here, live.</li>}
              {shop.payments.slice(0, 3).map((p) => {
                const sale = shop.sales.find((s) => s.id === p.saleId);
                return (
                  <li key={p.reference} className="flex items-center gap-2.5 rounded-2xl bg-[#17171b] px-3 py-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#ff8a3d] text-[0.6875rem] font-bold text-[#0d0d0f]">
                      {p.sender
                        .split(",")[0]!
                        .split(" ")
                        .map((w) => w[0])
                        .join("")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{p.sender.split(",")[0]}</span>
                      <span className="block truncate text-xs text-[#b8b4ab]">
                        {p.time}, {p.sender.split(", ")[1]}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-sm font-bold">
                      {naira(p.amountKobo)}
                      <span className={cn("block text-xs", !sale ? "text-[#ffd02e]" : "text-[#3de38a]")}>
                        {!sale ? "To check" : `Sale #${sale.id}`}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </Phone>

        <div className="md:col-span-2 lg:col-span-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-label font-bold text-fg-subtle uppercase">What the server did</h3>
            <button
              type="button"
              disabled={!lastPayment}
              onClick={() => lastPayment && setShop((s) => receiveWebhook(s, lastPayment))}
              className="border-2 border-ink bg-surface px-2.5 py-1 text-xs font-bold text-fg transition-colors hover:bg-card-yellow disabled:cursor-not-allowed disabled:opacity-40"
            >
              Demo: resend last webhook
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 border-2 border-ink text-center">
            <Tally label="Debits" value={naira(debits)} />
            <Tally label="Credits" value={naira(debits - ledgerSum(shop.ledger))} />
            <Tally label="Ledger adds up to" value={naira(Math.abs(ledgerSum(shop.ledger)))} good />
          </div>

          <ol ref={logRef} aria-label="Server log" className="mt-3 max-h-[24rem] space-y-1.5 overflow-y-auto pr-1">
            {shop.log.length === 0 && (
              <li className="text-sm text-fg-subtle">Nothing yet. Each payment shows up here as the server handles it.</li>
            )}
            {shop.log.map((line) => (
              <LogItem key={line.id} line={line} />
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-4 border-t-2 border-dashed border-line-soft pt-5 md:flex-row md:items-center md:justify-between">
        <p className="max-w-prose text-sm text-fg-muted">
          This runs Chakam&rsquo;s matching and ledger rules in your browser, with pretend money. In the app, a
          real server does this with PostgreSQL, and phones hear about each payment only after it&rsquo;s saved.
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

function Phone({ label, tone, children }: { label: string; tone: string; children: ReactNode }) {
  return (
    <figure className="mx-auto w-full max-w-[20rem]">
      <figcaption className="mb-2 text-center text-label font-bold text-fg-subtle uppercase">{label}</figcaption>
      <div className="rounded-[2.25rem] border-[6px] border-[#0d0d0f] bg-[#0d0d0f] shadow-[6px_6px_0_var(--ink)]">
        <div className={cn("flex min-h-[31rem] flex-col rounded-[1.8rem] p-5 transition-colors duration-500", tone)}>{children}</div>
      </div>
    </figure>
  );
}

function PhoneButton({
  tone,
  children,
  type = "button",
  ...props
}: { tone: "dark" | "yellow" | "text"; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      {...props}
      className={cn(
        "w-full rounded-full px-4 py-2.5 text-sm font-bold transition-opacity disabled:cursor-not-allowed disabled:opacity-40",
        tone === "dark" && "bg-[#0d0d0f] text-[#f4f1ea] hover:opacity-90",
        tone === "yellow" && "bg-[#ffd02e] text-[#0d0d0f] hover:opacity-90",
        tone === "text" && "py-1.5 hover:underline",
      )}
    >
      {children}
    </button>
  );
}

function Tally({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className={cn("border-ink px-2 py-2 [&:not(:first-child)]:border-l-2", good && "bg-card-mint")}>
      <p className="text-[0.6875rem] text-fg-subtle uppercase">{label}</p>
      <p className="font-mono text-sm font-bold text-fg">{value}</p>
    </div>
  );
}

const KIND_STYLE: Record<LogLine["kind"], { tag: string; color: string }> = {
  sale: { tag: "sale", color: "bg-card-sky" },
  webhook: { tag: "webhook", color: "bg-card-yellow" },
  match: { tag: "match", color: "bg-card-pink" },
  ledger: { tag: "ledger", color: "bg-card-mint" },
  live: { tag: "live", color: "bg-card-sky" },
  repeat: { tag: "repeat", color: "bg-card-yellow" },
};

function LogItem({ line }: { line: LogLine }) {
  const style = KIND_STYLE[line.kind];
  return (
    <li className="border-2 border-ink bg-bg px-3 py-2 text-sm">
      <span className={cn("mr-2 inline-block border-[1.5px] border-ink px-1.5 font-mono text-[0.6875rem] font-bold text-fg uppercase", style.color)}>
        {style.tag}
      </span>
      <span className="text-fg">{line.text}</span>
      {line.entries && (
        <table className="mt-2 w-full font-mono text-xs text-fg-muted">
          <tbody>
            {line.entries.map((e, i) => (
              <tr key={i}>
                <td className="pr-2">{e.side === "debit" ? "Debit" : "Credit"}</td>
                <td className="pr-2">{e.account}</td>
                <td className="text-right">{naira(e.amountKobo)}</td>
              </tr>
            ))}
            <tr className="font-bold text-fg">
              <td colSpan={2} className="pr-2">
                Adds up to
              </td>
              <td className="text-right">{naira(Math.abs(ledgerSum(line.entries)))}</td>
            </tr>
          </tbody>
        </table>
      )}
    </li>
  );
}
