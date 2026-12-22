# Municipal_Accounting 0.7.3 pilot

The source repository contains source code, browser assets and tests. The downloadable Windows x64 pilot ZIP also bundles a Node.js 24 runtime and a compiled launcher. Do not confuse a GitHub source archive with the Windows ZIP.

## Run a separate Windows pilot

1. Extract the entire ZIP to a new writable folder. Keep your original installation and its data folder separate.
2. The Windows pilot ZIP includes runtime/node.exe. If using source instead, install Node.js 24 or later.
3. Double-click Start-Pilot.cmd. Ensure port 41870 is free. Wait for the offline service message, then open http://127.0.0.1:41870/ in Edge. If startup fails or the address belongs to another installation, do not open it or enter records. Keep the window open. Use Ctrl+C to stop.
4. Create a test council and Chief Officer account. Start with synthetic entries. Start-Pilot.cmd writes to pilot-data. An ordinary npm start instead uses data and port 41863.
5. Open Financial review from the sidebar as Chief Officer, Accounts Officer or Internal Auditor. Select the year. Use Print review for a landscape report.

Before testing a backup, retain an independent copy of the original data and attachments. Restore only in a disposable pilot installation. Restoring replaces pilot records. Do not copy pilot databases back over production.

## Workflow changes

- Posted records are locked against direct editing. Chief Officers can correct current-year grant receipt amounts for simple two-line bank journals. The application checks the sanction and posts the reversal and replacement together. For split receipts, wrong bank, previous years or receipts with an existing discrepancy, review the case with Accounts. A generic reversal of a legacy grant journal can leave an exception in the register. Use the linked correction for amount changes.
- Chief Officers may cancel an active payment for an open year after confirming the funds were recovered or the payment stopped. The journal reversal restores the payable and returns the claim to the approved queue. The expenditure commitment remains. A cashier can reissue with a new cheque. This software does not stop a cheque at the bank.
- Budget revisions cannot fall below the opening utilisation and recorded voucher and payroll commitments. Closed years block new allocations, transfers and edits. Reversal dates cannot precede the original.
- Ledger actuals are signed net movements grouped by fund, financial year and budget account. Receipt heads use credit less debit. Expenditure heads use debit less credit. Bank opening journals are excluded. This is an accrual view. A cash collection or payment can settle an older balance. Available budget follows recorded commitments, so review manual journals and unmatched heads separately.
- The review recalculates saved bank comparisons using all postings through the statement date. It flags stale reconciliations and differences. It does not import or match bank statement lines.
- Filled Form 64 outputs use the configured council name. The original blank reference forms still identify Indapur. Verify all printed details and applicable templates before official use.

## Checks and remaining release work

The 80 local checks used Node 24 and disposable SQLite data. The suite covers core accounting (19), banks (14), schemes (18), payroll (21), Form 64 (7) and HTTP backup/restore (1). Additional local tests exercised the review script with a simulated DOM and generated English and Marathi sample PDFs. Run npm test without installing dependencies to repeat the six suites.

The GitHub workflow defines Windows and Linux runs after publication. These runs, live browser interaction, a fresh dependency installation and frontend rebuild, Windows launcher operation, and council sign-off remain outstanding. The packaged assets include the corresponding sidebar and PDF renderer changes. The existing bundled renderer supplies legacy formats during source builds. Keep it available.

Before rollout, reconcile a pilot month against the independent cashbook, bank statements, grants and budget registers. Inspect every exception and confirm opening balances, payroll, ledger totals, year-end carry-forward and print layouts. This build does not certify statutory compliance.


### Verification update (19 December 2026)

GitHub Actions run 50516489915 passed on Windows and Linux with Node 24, including dependency installation, a fresh build, tests and a syntax check. The fresh CI-built bundle was not runtime-smoke-tested.

An isolated Windows pilot using packaged prebuilt assets and an existing Node 24 runtime launched successfully. Synthetic sign-in, local bill and voucher creation, and English and Marathi Form 64 PDF generation were smoke-tested. This was not a complete accounting or deployment validation.

This update supersedes the earlier outstanding-check paragraph. Council reconciliation and sign-off, Windows distribution validation, and runtime verification of the freshly rebuilt bundle remain outstanding. This is a pilot release candidate, not a certified production release.

### v0.7.2 release gate

The Windows package is built from the same source revision as the tested code, not an overlay on a previous ZIP. CI checks the extracted ZIP, bundled runtime, isolated launcher startup and accounting tests. Full interactive Windows/Edge and council reconciliation remain separate pilot checks. The public browser demo uses synthetic data only.

### v0.7.3 installation isolation

The normal Windows EXE checks both the running server version and a fingerprint of its installation and data paths before opening Edge. If another installation, an older build, or an unexpected data directory is using the port, it refuses to open a ledger rather than reusing that service. It does not stop an existing municipal service. Use the documented separate pilot mode only after it reports successful startup, or a clean test PC. CI exercises this collision guard using two disposable extracted installations and a legacy status response.
