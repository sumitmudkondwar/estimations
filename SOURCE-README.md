# Estimating Tool — Source Code

Source snapshot: UI version 2.0.2, packaged 10 December 2026.

This package contains the current React frontend, Node.js/Express backend, calculation configurations, tests and launch scripts. The application package manifest retains its existing runtime version of 3.0.0; the displayed application release is 2.0.2.

## Start here

1. Install Node.js 22 or newer and pnpm on the target machine.
2. Extract the ZIP into a writable folder. Open a terminal in the extracted Estimating-Tool-2.0.2-source folder (where package.json lives).
3. Install the pinned dependencies:

   pnpm install --frozen-lockfile

4. For local development:

   pnpm dev

   Open http://127.0.0.1:8080. Stop with Ctrl+C.

5. To deploy a production build:

   pnpm build
   pnpm start

   On Windows, after installing dependencies, .\run-estimating-tool.ps1 builds and starts production mode. Pass -Dev for development mode. If script execution is restricted, use the pnpm commands under your organisation's normal policy.

npm is also supported: npm install, npm run dev, npm run build, npm start. The included lockfile is for pnpm; pnpm is the reproducible installation route. Initial dependency installation requires access to the package registry or an approved mirror/cache.

## Verify

From the extracted folder, after dependency installation:

    node --test server/*.test.js frontend/src/*.test.js
    pnpm build

After starting the server, GET /api/health should return {"status":"ok","runtime":"nodejs"}.

## Source map

- frontend/src/app.js: application screens, estimate calculations and saved-estimate workflows.
- frontend/src/home-navigation.js: home page layout and section icons.
- frontend/src/catalogue.js and feature-catalogue-data.js: feature browsing, matching and comparisons.
- frontend/src/estimate-principles.js: calculation guide and live rule tables.
- frontend/src/graphical-analysis.js and analysis-data.js: graphs and statistical comparisons.
- frontend/src/about.js: placeholders for the Estimating SOP, contacts and Engineering Practice.
- frontend/src/admin-workspace.js: saved-estimate management.
- frontend/src/excel-export.js: Excel export generation.
- frontend/src/styles.css: visual styles and responsive layouts.
- frontend/*.json: calculation factors, defaults and rate cards.
- server/: API, JSON persistence, calculation and comparison services.
- scripts/build.mjs and vite.config.js: frontend production build.
- data/: empty starter JSON stores.

Levels 1 and 2 currently share the active Level 1 configuration for each technology, as mapped by configUrls in app.js. Some older Level 2 configuration files remain for historical reference. Use the Estimate Principles page to inspect the active rules.

## Data

The package contains empty saved-estimates.json, actuals.json and relationships.json files. Existing estimates, actuals, internal references and browser-local records from the original installation are excluded.

Consequently, the catalogue and analysis screens start empty. To carry existing records into a deployment, back up the destination data directory, stop its server, and copy the three JSON stores from an authorised source. Run only one server process per data directory. Browser-only records are separate from these server files.

Back up the data directory regularly. Keep it outside replaceable application folders when deploying upgrades by setting DATA_DIR to an absolute persistent directory.

## Server settings

- HOST: default 127.0.0.1 (local machine only).
- PORT: default 8080.
- DATA_DIR: optional absolute path to persistent JSON data.

Example in PowerShell:

    $env:PORT = '8082'
    $env:DATA_DIR = 'C:\EstimatingToolData'
    pnpm start

For shared hosting, your deployment team should choose a service manager, TLS and an organisational authentication gateway/reverse proxy. The application does not implement server authentication: the built-in admin passcode only controls the UI and does not protect API access. Use the default loopback binding until the hosting access controls are in place. Do not run multiple replicas against the same JSON files.

## Package contents and exclusions

Included: editable application source, static assets, configurations, pnpm lockfile, tests and Windows launchers.
Excluded: node_modules, generated build output, logs, saved business data, repository metadata, local caches, Python workbook-import scripts and the previous Java/Maven implementation. The production frontend is rebuilt from source using pnpm build.

About-page reference links and contacts intentionally remain placeholders awaiting their owners' details.
