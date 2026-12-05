import { shell, heading, action } from "./ui.mjs";
import { amount, date, invoices, selectedId, status, total } from "../model.mjs";
import { billingAction, detailFacts, el, itemList } from "../view.mjs";

function render() {
  const invoice = invoices().find(row => row.id === selectedId);
  const main = shell(invoice?.id || "Unknown invoice");
  document.title = (invoice?.project || "Invoice unavailable") + " · Margin Press";
  if (!invoice) { main.append(heading("Invoice unavailable")); return; }
  const hero = el("section", "statement");
  const dateText = invoice.paid ? "Payment received on " : status(invoice) === "Overdue" ? "Payment was due on " : "Payment due on ";
  const timing = el("p", "date");
  const time = el("time", "", date(invoice.paid || invoice.due));
  time.dateTime = invoice.paid || invoice.due;
  timing.append(dateText, time);
  hero.append(heading(invoice.project), timing,
    el("p", "amount", amount(total(invoice))),
    billingAction(invoice, { action, verb: "Pay invoice", confirm: "Confirm payment" }, render));
  main.append(hero, detailFacts(invoice), itemList(invoice));
}
render();
