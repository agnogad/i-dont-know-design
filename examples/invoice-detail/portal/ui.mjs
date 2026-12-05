import { el, link } from "../view.mjs";
import { overviewUrl } from "../model.mjs";

export function shell(current) {
  const mast = el("header", "mast");
  mast.append(link(overviewUrl, "Margin Press", "brand"), el("span", "", "Client account"));
  const main = el("main");
  const nav = el("nav", "trail");
  nav.setAttribute("aria-label", "Account navigation");
  nav.append(link(overviewUrl, "Your invoices"), el("span", "", current));
  main.append(nav);
  document.body.replaceChildren(mast, main);
  return main;
}
export function heading(title) {
  const node = el("h1", "", title);
  node.tabIndex = -1;
  return node;
}
export function action(label, onClick) {
  const control = el("button", "button", label);
  control.type = "button"; control.addEventListener("click", onClick); return control;
}
