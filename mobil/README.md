# Certification Dashboard

This read-only dashboard shows Certification project charts and Panel/ATA breakdowns
from an anonymized AW Center JSON export. It loads the published file when opened.
Select a project card to open its aggregate charts. Every card uses the same mountain
image and its public project alias. Use **Proje seçimi** to return to the cards.
Project and panel aliases are local to each export and can change between updates.
The approved demo name **Proje İspanya** comes from the optional `display_name`
field on its project in the published snapshot.

[Open the dashboard](https://yacanka.github.io/certification-dashboard/)

Run all commands from the `mobil/` directory. Never put internal web exports here.

## Publish a snapshot

1. In AW Center, open **Administration → Projects → Dashboard**, select one project and choose **Download dashboard JSON**.
2. Review the export for public release. The report includes daily dates and aggregate
   counts. The published JSON and the Git history of earlier exports are public.
   To retain the demo name, confirm the demo project's alias in the new snapshot
   and add `"display_name": "Proje İspanya"` to that project before validation.
3. Validate the file before committing it.

   ```sh
   npm ci
   npm run validate:snapshot -- /path/to/certification-dashboard.json
   ```

4. Add or replace `public/data/certification-dashboard.json` in this repository.
   Merge the update into `main`. GitHub Actions validates the file again before deploying
   the static site. The Pages link displays the update after the deployment succeeds.

The dashboard shows an empty state before the first snapshot is published. For a
new deployment of this repository, select **GitHub Actions** under
**Settings → Pages → Build and deployment**.

## Local checks

Use Node.js 22.18 or newer on the 22.x line, or Node.js 24 and newer.

```sh
npm ci
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Run `npm run dev` for local development and open `/certification-dashboard/`.
Browser tests use synthetic snapshots under `tests/`, outside the publish directory.
