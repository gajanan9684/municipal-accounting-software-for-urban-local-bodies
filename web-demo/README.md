# Municipal Accounting web demonstration

Public demo — https://municipal-accounting-demo-gajanan.leantick32.chatgpt.site

The source of the static demonstration is in this directory. It includes a browser-only synthetic General Fund ledger. Visitors can add balanced sample journals, see budget and bank movements, export sample CSV, and reset their own browser data.

**Scope:** This is a demonstration of selected workflows, not the full desktop program. It does not connect to the desktop SQLite database, support officer roles, provide shared records, or accept real council accounts. Browser storage is local to each visitor and can be cleared. For an operational multi-officer deployment, implement a private hosted database, server-side authorization, backups, and an approved hosting and data policy. The v0.7.0 desktop source remains under app/ and public/.

To preview locally, serve web-demo/ as static files (for example with a simple local static server). No build is required. The deployed demonstration is hosted separately as a public Site and its source is mirrored here.
