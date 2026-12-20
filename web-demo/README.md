# Municipal Accounting v0.7.0 web preview

Public preview — https://municipal-accounting-demo-gajanan.leantick32.chatgpt.site

This preview uses the browser interface and bundled assets from the desktop v0.7.0 release in `public/`. The website serves `public/` as its root, injects `web-demo/demo-api.js` before `public/assets/bootstrap.js`, and adds `web-demo/demo-state.json` at `/demo-state.json`. `web-demo/index.html` shows the corresponding entry point.

The sample data was generated from the repository's synthetic accounting tests. The demo shows the original dashboard and 20-module navigation. Sample journal posting runs in the visitor's browser session. Other actions require the desktop server and return a clear error. Browser state can be reset with the banner button. This public preview does not host real municipal records or provide shared officer sign-in.

For a complete operational web application, the Node/SQLite server in `app/` needs a private hosted deployment, authenticated officer access, council isolation, backup and recovery, and review of permission and financial controls before entering actual records.
