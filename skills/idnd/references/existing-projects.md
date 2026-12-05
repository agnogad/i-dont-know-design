# Extending an existing interface

Run `node <skill-dir>/scripts/inspect.mjs <app-directory> --json` to locate named exports, import sites (including `tsconfig.json`/`jsconfig.json` path aliases and barrel re-exports), CSS variables, selectors and responsive rules. Inspect the smallest app directory that contains the target surface. The scan follows static source patterns in web files. Native themes and generated CSS need direct source inspection.

Open the nearest sibling screen and the referenced definitions. An import proves a declaration exists. Read its actual usage, keyboard behavior and narrow layout before reusing it. Record a short implementation decision with the source path and line for each of these:

- Page shell and heading from a screen serving the same audience.
- Existing action control, amount/date formatter, table or list, and tokens.
- One new element if the user's task has no equivalent in the project.

Map real data states to the primary action and the information it needs. For example, a customer with an outstanding invoice needs the balance, due date and payment action. A settled invoice needs the paid date and receipt. An accountant records a payment in a ledger. Reuse the product's wording for each audience.

Exercise the screen with a long unbroken name, missing optional fields, forty line items, 320px width and enlarged default text. Check both the document and individual controls for clipped content. Fix the layout at its source. Record the fixture, viewport and observed result in the PR.
