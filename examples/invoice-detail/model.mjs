// Dates are fixed so both products show the same reproducible billing period.
export const asOf = "2026-12-05";
const records = [
  { id: "INV-1042", project: "Winter catalogue", customer: "Barton Print Co.", due: "2026-11-28", paid: null,
    address: "18 Foundry Lane, York", items: [["Cover design", 1, 68000], ["Page composition", 8, 9500], ["Press proof", 2, 8000]] },
  { id: "INV-1031", project: "Autumn stationery", customer: "Barton Print Co.", due: "2026-11-08", paid: "2026-11-06",
    address: "18 Foundry Lane, York", items: [["Letterhead design", 1, 42000], ["Envelope layout", 1, 14500]] },
  { id: "INV-1056", project: "Exhibition programme", customer: "Barton Print Co.", due: "2026-12-18", paid: null,
    address: "18 Foundry Lane, York", items: [["Programme artwork", 1, 96000], ["Proof corrections", 2, 6500]] }
];
const query = new URLSearchParams(location.search);
const stress = query.get("fixture") === "stress";
const namespace = location.pathname.split("/").slice(0, -1).join("/");
const key = id => `invoice-demo:${namespace}:${stress}:${id}`;

export function invoices() {
  return records.map(record => {
    const invoice = { ...record };
    if (stress) {
      invoice.customer = "NorthernPaperConservationAndLetterpressCollective".repeat(3);
      invoice.address = null;
      invoice.items = Array.from({ length: 40 }, (_, i) => [`Print signature ${i + 1}`, i % 3 + 1, 9500]);
    }
    invoice.paid = sessionStorage.getItem(key(invoice.id)) === asOf ? asOf : record.paid;
    return invoice;
  });
}
export const selectedId = query.get("invoice") || records[0].id;
export function detailUrl(id) {
  const params = new URLSearchParams({ invoice: id });
  if (stress) params.set("fixture", "stress");
  return "invoice.html?" + params;
}
export const overviewUrl = stress ? "./?fixture=stress" : "./";
export const total = invoice => invoice.items.reduce((sum, [, qty, cents]) => sum + qty * cents, 0);
export const amount = cents => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
export const date = iso => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
export const status = invoice => invoice.paid ? "Paid" : invoice.due < asOf ? "Overdue" : "Outstanding";
export function settle(id) { sessionStorage.setItem(key(id), asOf); }
export function receipt(invoice) {
  const text = [invoice.id, invoice.customer, invoice.project, "Paid " + date(invoice.paid),
    ...invoice.items.map(([name, qty, cents]) => `${name} × ${qty} — ${amount(qty * cents)}`),
    "Total received " + amount(total(invoice))].join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = invoice.id + "-receipt.txt"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
