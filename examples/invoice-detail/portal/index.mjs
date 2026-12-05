import { shell, heading, action } from "./ui.mjs";
import { amount, detailUrl, invoices, status, total } from "../model.mjs";
import { el, link } from "../view.mjs";

document.title = "Your invoices · Margin Press";
const main = shell("Billing history");
main.append(heading("Your invoices"));
const list = el("div", "history");
for (const invoice of invoices()) {
  const row = el("article");
  row.append(el("p", "", invoice.id + " · " + status(invoice)), link(detailUrl(invoice.id), invoice.project),
    el("strong", "", amount(total(invoice))));
  list.append(row);
}
main.append(list, action("Print billing history", () => window.print()));
