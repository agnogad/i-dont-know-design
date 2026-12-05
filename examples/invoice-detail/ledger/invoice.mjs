import { shell, heading, action } from "./ui.mjs";
import { amount, date, invoices, selectedId, status, total } from "../model.mjs";
import { billingAction, detailFacts, el, itemList } from "../view.mjs";

function render() {
  const invoice = invoices().find(row => row.id === selectedId);
  const main = shell(invoice?.id || "Unknown invoice");
  document.title = (invoice?.id || "Invoice unavailable") + " · Pulseboard";
  if (!invoice) { main.append(heading("Invoice unavailable")); return; }
  const header = el("div", "invoice-title");
  header.append(heading(invoice.id), el("span", "status " + status(invoice).toLowerCase(), status(invoice)));
  const summary = el("section", "ledger-summary");
  const balance = el("div");
  balance.append(el("p", "", invoice.paid ? "Amount received" : "Balance due"), el("strong", "amount", amount(total(invoice))));
  const timing = el("div");
  timing.append(el("p", "", invoice.paid ? "Paid on" : "Due date"), el("strong", "", date(invoice.paid || invoice.due)));
  summary.append(balance, timing, billingAction(invoice, { action, verb: "Record payment", confirm: "Confirm payment" }, render));
  const body = el("div", "ledger-body");
  body.append(detailFacts(invoice), itemList(invoice));
  main.append(header, el("p", "project", invoice.project), summary, body);
}
render();
