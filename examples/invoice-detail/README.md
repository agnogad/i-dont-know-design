# One invoice brief, two existing visual systems

Add an invoice detail screen that helps the current user decide what to do next. These are two small, runnable reference implementations of this brief. Each includes a sibling billing-history screen, shared controls, its own stylesheet and the same set of invoices. The ledger borrows the teal ink and tabular layout of the repository's Pulseboard example. The customer portal uses a narrow print-inspired statement.

Serve the repository root, for example with `python3 -m http.server 3000`. Open `/examples/invoice-detail/ledger/` or `/examples/invoice-detail/portal/`. Select an invoice from the register. The example uses December 5, 2026 as its billing date. Confirmations affect local tab storage only. A receipt downloads as plain text.

| Decision | Accounting workspace | Customer account |
| --- | --- | --- |
| Reuse | The register and detail import the shell, heading and action control from [ledger/ui.mjs](ledger/ui.mjs). | Both pages import the masthead, reading hierarchy and action control from [portal/ui.mjs](portal/ui.mjs). |
| Hierarchy | Invoice ID and status first, followed by the outstanding or received amount. On wide screens, account facts sit beside the lines. | Project name, payment date or deadline, then the amount and action. The receipt reads from top to bottom. |
| Primary action | Record payment on an outstanding or overdue invoice. | Pay an outstanding or overdue invoice. |
| Settled | Show the paid date and download a receipt. | Show the paid date and download a receipt. |

Run `node bin/install.js inspect examples/invoice-detail --json` from the repository root to locate shared definitions and the imports on the sibling and detail screens. Source references can be checked against the implementation. The scanner supplies evidence to the agent. These two implementations are authored examples.

For stress data append `?fixture=stress` to either register or `&fixture=stress` to a detail URL that already contains an invoice ID. This switches to a long unbroken customer name, no billing address and forty line items. Keyboard, date, receipt, layout and enlarged-text checks live in [the browser suite](../../test/browser/invoices.test.mjs).
