import { shell, heading, action } from "./ui.mjs";
import { amount, date, invoices, detailUrl, status, total } from "../model.mjs";
import { el, link } from "../view.mjs";

document.title = "Receivables · Pulseboard";
const main = shell("Invoice register");
main.append(heading("Invoice register"));
const list = el("div", "register");
for (const invoice of invoices()) {
  const row = el("article", "register-row");
  row.append(link(detailUrl(invoice.id), invoice.id), el("strong", "", invoice.project),
    el("span", "", status(invoice)), el("span", "", date(invoice.due)), el("b", "", amount(total(invoice))));
  list.append(row);
}
main.append(list, action("Print register", () => window.print()));
