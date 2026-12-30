# Certification Dashboard for Confluence

This Vue 3 dashboard opens without a server or network connection. All data, charts, artwork, scripts and styles are embedded in one HTML file. The project picker and filters work locally. Chart settings last for the current session.

## Update all projects

1. In AW Center, open **Administration → Projects → Dashboard** and choose **Web Dashboard JSON indir**. Save the file outside this repository. This button exports every accessible Certification project, regardless of the selection for the anonymous download.
2. From `web/`, run `npm ci` on first setup and after dependency changes. Use Node.js 22.18+ on the 22.x line or Node.js 24+.
3. Run the command below for each export.

```powershell
npm run build -- --data "C:\Exports\certification-dashboard-web.json"
```

Open `dist/certification-dashboard.html` in a browser to verify the report date, projects and charts. Replace the HTML in the restricted Confluence macro with this file. For a macro that accepts only a fragment, use the complete `<iframe ...></iframe>` element from the body. The macro must preserve `srcdoc` and allow JavaScript. PNG export also requires permission to download files. The embedded frame isolates the dashboard from the host page's styles and navigation.

**Keep the export and the HTML private.** Anyone who can access either file can read all included projects. AW Center permission changes do not revoke existing copies. Replace outdated files and review access to Confluence page and attachment history.

## Data and verification

The build accepts the version 1 `certification-dashboard-web` format. Anonymous mobile exports are rejected. Invalid input leaves the previous successful output in place. The report uses the export date for all schedule comparisons. Rebuild with a new export to refresh it.

To run the tests in a development checkout, use the following commands. The sample build replaces the local HTML with a synthetic dashboard.

```sh
npm ci
npm run typecheck
npm test
npm run build -- --data tests/demo.json
npx playwright install chromium
npm run test:e2e
```

The chart and picker components are adapted from AW Center's shared Certification dashboard. The web bundle contains no document register, risk records, authentication or AW Center API client.
