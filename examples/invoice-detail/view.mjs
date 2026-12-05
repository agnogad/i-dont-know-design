import { amount, receipt, settle, total } from "./model.mjs";

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function link(href, label, style) {
  const node = el("a", style, label);
  node.href = href;
  return node;
}

export function detailFacts(invoice) {
  const list = el("dl", "facts");
  const facts = [["Billed to", invoice.customer]];
  if (invoice.address) facts.push(["Billing address", invoice.address]);
  for (const [label, value] of facts) list.append(el("dt", "", label), el("dd", "", value));
  return list;
}

export function itemList(invoice) {
  const section = el("section", "items");
  const heading = el("h2", "", "Line items");
  const table = el("table");
  table.setAttribute("aria-label", "Line items");
  const head = table.createTHead().insertRow();
  for (const text of ["Description", "Qty", "Amount"]) {
    const th = el("th", "", text); th.scope = "col"; head.append(th);
  }
  const body = table.createTBody();
  for (const [label, quantity, cents] of invoice.items) {
    const row = body.insertRow();
    row.insertCell().textContent = label;
    row.insertCell().textContent = String(quantity);
    row.insertCell().textContent = amount(quantity * cents);
  }
  section.append(heading, table);
  return section;
}

export function billingAction(invoice, { action, verb, confirm }, render) {
  if (invoice.paid) return action("Download receipt", () => receipt(invoice));
  return action(verb, () => {
    const dialog = el("dialog");
    const title = el("h2", "", confirm);
    title.id = "confirm-title";
    dialog.setAttribute("aria-labelledby", title.id);
    const cancel = action("Cancel", () => dialog.close());
    cancel.classList.add("secondary");
    const commit = action(confirm, () => {
      settle(invoice.id);
      dialog.close();
      render();
      document.querySelector("main h1").focus();
    });
    const actions = el("div", "actions");
    actions.append(cancel, commit);
    dialog.append(title, el("p", "", invoice.id + " · " + amount(total(invoice))),
      el("p", "", "This example records the payment in this tab."), actions);
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    document.body.append(dialog); dialog.showModal(); cancel.focus();
  });
}
