# Estimating Tool

React frontend and Node.js/Express backend for Level 0, Level 1 and Level 2 estimates, saved estimates, release actuals, relationships, quality reviews and Excel exports.

## Requirements and setup

Install Node.js 22 or newer. From this folder:

```powershell
npm install
npm run dev
```

Open http://127.0.0.1:8080. Development mode serves React through Vite with live updates and the API through Express on the same port.

For a production build:

```powershell
npm run build
npm start
```

The Windows launcher builds and starts both UI and API:

```powershell
.\run-estimating-tool.ps1
# Development mode:
.\run-estimating-tool.ps1 -Dev
```

`run-backend.ps1` is an alias for the same launcher. Stop the server with Ctrl+C. If port 8080 is already used by the old Java app, stop that app or set `$env:PORT = '8082'` before starting Node.

pnpm is also supported (`pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm build`, `pnpm start`). The included pnpm lockfile pins the tested dependency tree.

## Structure

- `frontend/src/app.js`: existing React UI and estimating workflows.
- `frontend/src/admin-workspace.js`: React administration workspace.
- `frontend/src/excel-export.js`: Excel export generation.
- `frontend/*.json`: rate cards and sizing configuration, copied into the client build.
- `server/app.js`: Express API, validation and resource mapping.
- `server/store.js`: JSON persistence using atomic file replacement.
- `server/estimate.js`: decimal calculations matching the Java rounding rules.
- `server/review.js`: historical estimate and actual-delivery quality review rules.
- `build/client`: generated React bundle, including local React dependencies; no React CDN is required.

The previous Java sources, Maven tooling, demos and historical distribution folders remain available as references. They are not needed by the Node.js application. Change active configuration in `frontend`, not the old Java resources.

## Data and configuration

The API uses the existing `data/saved-estimates.json`, `data/actuals.json` and `data/relationships.json` files without a conversion step. Existing IDs, timestamps and payloads remain readable. Back up `data` before switching runtimes and run only one backend against a data directory at a time. Invalid stores fail without being overwritten.

Environment variables:

- `PORT`: HTTP port, default `8080`.
- `HOST`: listen address, default `127.0.0.1`.
- `DATA_DIR`: optional path to an alternative data directory.

The existing admin passcode remains a UI feature; this migration does not add server authentication.

## API

- `GET /api/health`
- `GET /api/rates`
- `POST /api/estimate`
- `POST /api/ai/estimate-review`
- `GET/POST /api/estimates`, `GET/PUT/DELETE /api/estimates/:id`
- `GET/POST /api/actuals`, `GET/PUT/DELETE /api/actuals/:id`
- `GET/POST /api/relationships`, `GET/PUT/DELETE /api/relationships/:id`

Quality review uses the existing deterministic comparison rules; it does not call an external AI service. Browser-local fallback behavior remains available if an API request fails.

## Verification

```powershell
npm test
npm run build
```

Tests use temporary data directories and cover persisted CRUD, existing Java JSON compatibility, validation, decimal rounding, review ranking, multiple estimate areas and stored actuals. They do not modify your saved records.
