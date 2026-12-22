# Municipal_Accounting

**0.7.3 source (Windows pilot)** · [Windows pilot instructions, financial review and limitations](PILOT.md)

Municipal_Accounting is a local municipal accounting application for Windows. It includes officer sign-ins, voucher approvals, budgeting, payroll, bank accounts, and grant registers. The application stores records in a local SQLite database.

## Try Municipal_Accounting

- **[Download the latest Windows pilot](https://github.com/gajanan9684/municipal-accounting-software-for-urban-local-bodies/releases/latest)** — open Assets, download the Windows x64 ZIP, extract to a new writable folder and run `Municipalaccounting.exe` on Windows 10 or 11 with Edge. Keep existing installation and records separate. The launcher refuses to open a different installation or version that is already using its port. For isolated tests on a PC with another copy running, follow [the separate pilot instructions](PILOT.md#run-a-separate-windows-pilot).
- **[Try the original version-7 browser demo](https://municipal-accounting-demo-gajanan.leantick32.chatgpt.site)** — synthetic, disposable sample records; not a shared accounting service. No real municipal data should be entered.

The release is a pilot, not a certified production accounting system. Reconcile a pilot month with independently maintained records before official use.

## Run from source

1. Install Node.js 24 or later and extract or clone this project into a writable folder.
2. Run `npm start` in the project folder.
3. Only after the server prints its successful offline startup message, open `http://127.0.0.1:41863/` in Edge or Chrome. If startup fails or that port is already in use, do not open the address. Complete the initial council and Chief Officer setup.

The checked-in browser bundle allows `npm start` to run without installing npm dependencies. The application creates a clean `data` folder on first run. Keep that folder private and back it up separately. The Windows launcher source is under `tools/Launcher.cs`.

## Develop

Run `npm install` followed by `npm run build` to rebuild the application. Run `npm test` to check the accounting workflows with synthetic test data.

The cash journal safeguard introduced in v0.7.1 prevents ordinary manual journals from making cash in hand negative. The release remains a pilot and must be reconciled against independent records before official use.

The reference catalogue and generated blank English and Marathi Form 64 are included. Features that open or append to original statutory PDFs require separately supplied copies at the catalogue paths. Validate outputs and workflows against the applicable accounting rules before official use.

The project code is released under the MIT License. See `LICENSE`, `docs/THIRD-PARTY-NOTICES.txt`, and `public/fonts/OFL.txt`.
