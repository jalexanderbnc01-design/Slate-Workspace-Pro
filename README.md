# Slate Workspace Pro

Independent application workspace using the verified live Career Engine V2.3 UI as the runtime foundation. The destination contains a local UI composition with the original Career Engine navigation and side panels plus 13 additional application tabs in the center workspace.

## Career Engine foundation

- Development URL: `http://127.0.0.1:4310/` (redirects to `/apps/career-engine/index.html`)
- Production validation URL used during testing: `http://127.0.0.1:4311/` (the temporary smoke server was stopped after validation)
- Editable source preserved at: `apps/career-engine/src/`
- Previous editable entry preserved at: `apps/career-engine/index.editable.html`
- Verified live runtime copy: `apps/career-engine/public/apps/career-engine/`
- Tab metadata: `shared/contracts/application-tabs.json` (schema 1.1; UI composition only)

The live shell is a compiled runtime artifact, not an editable shell source. The runtime copy was checked against `E:\slate\exports\Career-Engine-v230-verify\dist\apps\career-engine\`; key shell and submodule artifacts are byte-identical. One embedded Google API key value was redacted only in the destination copy. The operator explicitly authorized retaining the legacy application profile/demo content in this runtime copy; no unrelated personal documents or private databases are included. No files under `E:\slate` were modified. See `audit/phase-2-live-privacy-disposition.json`.

## Install dependencies

Bun is the validated dependency installation method for this phase. The npm lockfile has stale root metadata; do not use `npm ci` until that lockfile is reconciled.

```bash
cd E:/slate-workspace-pro/apps/career-engine
bun install --frozen-lockfile
```

## Development

```bash
cd E:/slate-workspace-pro
npm run dev
```

Open `http://127.0.0.1:4310/`. The server defaults to port `4310`; HMR uses independent port `24679`.

PowerShell equivalent:

```powershell
cd E:\slate-workspace-pro
npm run dev
```

## Production build and server

```bash
cd E:/slate-workspace-pro
npm run build
PORT=4311 NODE_ENV=production npm start
```

Open `http://127.0.0.1:4311/` after starting the production server.

Windows PowerShell production equivalent:

```powershell
cd E:\slate-workspace-pro
npm run build
$env:PORT = "4311"
$env:NODE_ENV = "production"
npm start
```

## Local UI composition

- The copied live shell retains its 25 original navigation buttons, Target Settings panel, Action Desk, and center workspace.
- Thirteen additional tabs are registered by `public/apps/career-engine/workspace-pro-tabs.js`.
- Each additional application uses an isolated iframe under `public/frames/`; visited frames remain mounted while hidden to preserve their local state.
- `public/frames/local-only.js` is injected into the copied HTML entry points to block API, cross-origin fetch/XHR, WebSocket, EventSource, and beacon connections.
- The Portfolio Site's external Google Maps iframe is replaced with an explicit local-unavailable panel.
- Data Matrix uses the copied local SQL.js/WASM files; its CDN fallback is disabled.
- Adapters and bridges remain not implemented. No backend services, databases, or external application integrations are connected.

## Environment configuration

Copy `.env.example` to a gitignored `.env` in the appropriate root or app directory and supply operator-approved values. No real `.env` or Firebase JSON credential file is included.

- `PORT` and `APP_URL` configure the independent server.
- `GEMINI_API_KEY` is server-side only and is not required for local UI startup.
- `VITE_FIREBASE_*` values are supplied at build time by the hosting environment.
- `VITE_WORKSPACE_SYNC_ENABLED` defaults to `false`. LocalStorage remains authoritative; do not enable synchronization until an approved same-origin proxy and isolated snapshot store are configured.
- AI tests must use Ollama at `http://127.0.0.1:11434` with an explicitly selected policy model; do not substitute cloud AI providers for tests.

## Validation

- `bun run lint`: passed.
- `bun run build`: passed.
- Development and production 13-tab browser matrices: PASS. All frames were nonempty; Target Settings and iframe state survived switching; layout had no horizontal overflow; no page errors, console errors, failed requests, or API requests were captured in those matrices.
- All 25 original Career Engine navigation buttons were activated. Interview Workspace, Career Plan, and Data Steward use shadow DOM; their content was verified separately.
- Remaining legacy limitations: Data Matrix has a pre-existing `toFixed` error also observed on the original port `3002` UI, and some legacy embedded HTML tools can request public CDNs/fonts. Backend-dependent functionality remains unavailable by design.

Detailed evidence is in `audit/phase-2-live-validation.json`, `audit/phase-2-live-runtime-copy.json`, and `audit/phase-2-live-runtime-adjustments.json`. Earlier Phase 1 and Phase 1B reports remain in this directory.
