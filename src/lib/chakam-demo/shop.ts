// A small, in-browser version of Chakam's sale and ledger rules, from the app's own code:
// apps/api/src/modules/sales/rules.ts and apps/api/src/ledger/movements.ts.
// Money is always a whole number of kobo, as in the app.

export type Kobo = number;

/** ₦50 to ₦5,000,000, the app's own limits. */
export const SMALLEST_SALE: Kobo = 5_000;
export const LARGEST_SALE: Kobo = 500_000_000;

export type SaleStatus = "waiting" | "part_paid" | "paid" | "accepted_short" | "cancelled";

export type Sale = { id: number; amountKobo: Kobo; receivedKobo: Kobo; status: SaleStatus };

export type Payment = { reference: string; amountKobo: Kobo; saleId?: number; sender: string; time: string };

export type Entry = { account: "provider_cash" | "shop_available"; side: "debit" | "credit"; amountKobo: Kobo };

/** One line in "what the server did". */
export type LogLine = { id: number; kind: "webhook" | "match" | "ledger" | "live" | "repeat" | "sale"; text: string; entries?: Entry[] };

export type Shop = {
  sales: Sale[];
  payments: Payment[];
  /** Every webhook reference ever saved. A reference is only ever used once. */
  seen: string[];
  ledger: Entry[];
  log: LogLine[];
  nextSale: number;
  nextEvent: number;
  nextLine: number;
};

export const emptyShop: Shop = { sales: [], payments: [], seen: [], ledger: [], log: [], nextSale: 1, nextEvent: 1, nextLine: 1 };

export const leftToPay = (sale: Pick<Sale, "amountKobo" | "receivedKobo">) => Math.max(0, sale.amountKobo - sale.receivedKobo);

export const isOpen = (sale: Sale) => sale.status === "waiting" || sale.status === "part_paid";

/**
 * Which sale is this money for? Everyone pays into one account number, so the amount is all
 * there is to go on. The sender's name proves nothing.
 */
export function chooseSale(amountKobo: Kobo, sales: Sale[]): { kind: "match"; saleId: number } | { kind: "ask"; saleIds: number[] } | { kind: "none" } {
  const fits = sales.filter((sale) => isOpen(sale) && leftToPay(sale) === amountKobo);
  const [first, second] = fits;
  if (!first) return { kind: "none" };
  if (second) return { kind: "ask", saleIds: fits.map(({ id }) => id) };
  return { kind: "match", saleId: first.id };
}

/** Too much still counts as paid. The shop gives the change itself. */
export const statusAfter = (amountKobo: Kobo, receivedKobo: Kobo): SaleStatus => (receivedKobo >= amountKobo ? "paid" : "part_paid");

/** The provider holds more money, and the shop is owed it. */
const paymentReceived = (amountKobo: Kobo): Entry[] => [
  { account: "provider_cash", side: "debit", amountKobo },
  { account: "shop_available", side: "credit", amountKobo },
];

/** Debits minus credits. Every transaction, and so the whole ledger, must come to zero. */
export const ledgerSum = (entries: Entry[]) => entries.reduce((sum, e) => sum + (e.side === "debit" ? e.amountKobo : -e.amountKobo), 0);

/** What the shop can withdraw: everything credited to it. */
export const shopBalance = (entries: Entry[]) =>
  entries.filter((e) => e.account === "shop_available").reduce((sum, e) => sum + (e.side === "credit" ? e.amountKobo : -e.amountKobo), 0);

export function naira(kobo: Kobo): string {
  const whole = Math.floor(kobo / 100).toLocaleString("en-NG");
  const rest = kobo % 100;
  return rest === 0 ? `₦${whole}` : `₦${whole}.${String(rest).padStart(2, "0")}`;
}

/** "5,000", "5000" or "₦5k" → kobo. Undefined when it isn't a whole naira amount. */
export function readAmount(text: string): Kobo | undefined {
  const t = text.trim().toLowerCase().replace(/[₦,\s]/g, "").replace(/^n/, "");
  const m = /^(\d+(?:\.\d+)?)(k)?$/.exec(t);
  if (!m) return undefined;
  const value = Number(m[1]) * (m[2] ? 1000 : 1);
  return Number.isFinite(value) ? Math.round(value * 100) : undefined;
}

function addLines(shop: Shop, lines: Omit<LogLine, "id">[]): Pick<Shop, "log" | "nextLine"> {
  let next = shop.nextLine;
  const added = lines.map((line) => ({ ...line, id: next++ }));
  return { log: [...shop.log, ...added].slice(-40), nextLine: next };
}

export function startSale(shop: Shop, amountKobo: Kobo): Shop {
  const sale: Sale = { id: shop.nextSale, amountKobo, receivedKobo: 0, status: "waiting" };
  return {
    ...shop,
    sales: [...shop.sales, sale],
    nextSale: shop.nextSale + 1,
    ...addLines(shop, [{ kind: "sale", text: `Sale #${sale.id} opened for ${naira(amountKobo)}` }]),
  };
}

export function setStatus(shop: Shop, saleId: number, status: SaleStatus, note: string): Shop {
  return {
    ...shop,
    sales: shop.sales.map((s) => (s.id === saleId ? { ...s, status } : s)),
    ...addLines(shop, [{ kind: "sale", text: note }]),
  };
}

/** The provider takes the money and sends a signed webhook, with a new reference. */
export function customerPays(shop: Shop, amountKobo: Kobo, sender: string, time: string): Shop {
  const reference = `evt_${String(shop.nextEvent).padStart(4, "0")}`;
  return receiveWebhook({ ...shop, nextEvent: shop.nextEvent + 1 }, { reference, amountKobo, sender, time });
}

/** The webhook arrives. Saved first, then one transaction: payment, match and ledger together. */
export function receiveWebhook(shop: Shop, payment: Omit<Payment, "saleId">): Shop {
  if (shop.seen.includes(payment.reference)) {
    return {
      ...shop,
      ...addLines(shop, [
        { kind: "repeat", text: `Webhook ${payment.reference} arrived again. Already saved, so nothing is posted twice` },
      ]),
    };
  }

  const choice = chooseSale(payment.amountKobo, shop.sales);
  const saleId = choice.kind === "match" ? choice.saleId : undefined;
  const matchText =
    choice.kind === "match"
      ? `Matched to sale #${choice.saleId}: exactly the amount it needs`
      : choice.kind === "ask"
        ? `Sales ${choice.saleIds.map((id) => `#${id}`).join(" and ")} both need ${naira(payment.amountKobo)}, so the staff will choose`
        : "No open sale needs exactly this amount, so the staff are asked to check it";

  const entries = paymentReceived(payment.amountKobo);
  const sales = shop.sales.map((sale) => {
    if (sale.id !== saleId) return sale;
    const receivedKobo = sale.receivedKobo + payment.amountKobo;
    return { ...sale, receivedKobo, status: statusAfter(sale.amountKobo, receivedKobo) };
  });

  return {
    ...shop,
    sales,
    seen: [...shop.seen, payment.reference],
    payments: [{ ...payment, saleId }, ...shop.payments],
    ledger: [...shop.ledger, ...entries],
    ...addLines(shop, [
      { kind: "webhook", text: `Webhook ${payment.reference}: signature checked, saved, answered` },
      { kind: "match", text: matchText },
      { kind: "ledger", text: `Posted to the ledger in the same transaction`, entries },
      { kind: "live", text: "Committed, then every phone in the shop was told" },
    ]),
  };
}

/** The staff say which sale an unmatched payment was for. The ledger already has the money. */
export function linkPayment(shop: Shop, reference: string, saleId: number): Shop {
  const payment = shop.payments.find((p) => p.reference === reference);
  const sale = shop.sales.find((s) => s.id === saleId);
  if (!payment || payment.saleId !== undefined || !sale || !isOpen(sale)) return shop;
  const receivedKobo = sale.receivedKobo + payment.amountKobo;
  const status = statusAfter(sale.amountKobo, receivedKobo);
  return {
    ...shop,
    payments: shop.payments.map((p) => (p.reference === reference ? { ...p, saleId } : p)),
    sales: shop.sales.map((s) => (s.id === saleId ? { ...s, receivedKobo, status } : s)),
    ...addLines(shop, [
      { kind: "match", text: `Staff linked ${naira(payment.amountKobo)} to sale #${saleId}. The ledger didn't change: the shop already had the money` },
    ]),
  };
}
