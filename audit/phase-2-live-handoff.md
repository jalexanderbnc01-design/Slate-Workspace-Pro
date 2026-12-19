# Phase 2 live Career Engine UI handoff

## Result

**UI composition: PASS WITH LEGACY LIMITATIONS.** The destination now opens the verified live Career Engine V2.3 interface at `http://127.0.0.1:4310/`, with the original 25 navigation buttons and the 13 additional application tabs in the center workspace.

The combined shell's editable source is still unavailable. The shell was copied as a verified runtime artifact, as authorized; it was not reconstructed from the minified bundle. The editable six-module source remains preserved separately.

## Foundation and privacy

- Live authority: `E:\slate\slate\apps\career-engine\`
- Verified export: `E:\slate\exports\Career-Engine-v230-verify\dist\apps\career-engine\`
- Destination runtime copy: `E:\slate-workspace-pro\apps\career-engine\public\apps\career-engine\`
- 127 files copied; one Google API key value redacted only in the destination copy.
- Operator explicitly authorized retaining the legacy application profile/demo content in this runtime copy; no unrelated personal documents or private databases are included. See `phase-2-live-privacy-disposition.json`.
- Key shell and submodule artifacts match the verified export byte-for-byte.
- Final public and production runtime scans found no private keys, exact Google API keys, or `sk-` tokens.
- Original source hash checks passed for `index.html`, the shell JS/CSS, Career Plan, Data Steward, and Interview Workspace artifacts.
- No original `E:\slate` files were modified.

## Additional application tabs

| Application | UI status | Backend/adapter status |
|---|---|---|
| Slate Workspace | PASS — nonempty isolated frame | Not connected |
| Slate Notes | PASS — nonempty isolated frame | Not connected |
| Slate Regimen | PASS — nonempty isolated frame | Not connected |
| Smart Sheets | PASS — nonempty isolated frame | Not connected |
| Human Core | PASS — nonempty isolated frame | Not connected |
| LEXSTRATUM | PASS — relative asset build fixed | Not connected |
| Slate OS | PASS — nonempty isolated frame | Not connected |
| Slate Calendar | PASS — nonempty isolated frame | Not connected |
| Persona Messaging | PASS — nonempty isolated frame | Not connected |
| VPN Client Dashboard | PASS — nonempty isolated frame | Not connected |
| ArduPlan | PASS — nonempty isolated frame | Not connected |
| Slate Asset & Project Library | PASS — nonempty isolated frame | Not connected |
| Slate Universal Preview | PASS — nonempty isolated frame | Not connected |

Both development and production 13-tab matrices passed with:

- all 13 frames nonempty;
- Target Settings and iframe state preserved across switches;
- original left panel, right panel, center workspace, and single topbar retained;
- no horizontal page overflow at 1920px;
- no page errors, console errors, failed requests, or API requests in those matrices.

All 25 original Career Engine navigation buttons were activated. Interview Workspace, Career Plan, and Data Steward content was verified in shadow DOM.

## Validation and startup

- `bun run lint`: PASS
- `bun run build`: PASS
- Development 13-tab matrix: PASS
- Production 13-tab matrix: PASS
- Production smoke server on port `4311`: stopped after validation
- Development server on port `4310`: left running

```bash
cd E:/slate-workspace-pro
npm run dev
```

Open `http://127.0.0.1:4310/`.

Production:

```bash
cd E:/slate-workspace-pro
npm run build
PORT=4311 NODE_ENV=production npm start
```

## Modified destination areas

- `apps/career-engine/index.html` — root redirect to the verified live runtime
- `apps/career-engine/index.editable.html` — preserved previous editable entry
- `apps/career-engine/public/apps/career-engine/` — verified runtime copy and local composition
- `apps/career-engine/public/apps/career-engine/workspace-pro-tabs.js` — 13-tab host
- `apps/career-engine/public/frames/` — local-only frame assets; LEXSTRATUM rebuilt with relative assets
- `apps/lexstratum/vite.config.ts` — relative frame output configuration
- `shared/contracts/application-tabs.json` — schema 1.1 UI-composition metadata
- `shared/contracts/tab-host-contract.ts` — UI-only contract update
- `README.md` — startup, architecture, and validation documentation
- `audit/phase-2-live-*.json`, `audit/phase-2-live-evidence/`, and this handoff report

## Remaining blockers and limitations

1. The combined shell remains compiled output; future editable shell changes require the missing source or an approved new composition approach.
2. Backend-dependent features are disabled. Adapters and bridges remain not implemented.
3. Data Matrix has a pre-existing `toFixed` error also observed on the original port `3002` UI. Its local WASM path is fixed, but that application error is not silently hidden.
4. Some legacy embedded HTML tools can request public CDNs/fonts. The external Google Maps embed was removed; API calls in the required 13-tab matrices were blocked.
5. No GitHub push, backend integration, database migration, original-application modification, or Phase 3 work was performed.

## Evidence

- `audit/phase-2-live-validation.json`
- `audit/phase-2-live-evidence/development-13-tab.json`
- `audit/phase-2-live-evidence/production-13-tab.json`
- `audit/phase-2-live-evidence/original-tabs.json`
- `audit/phase-2-live-runtime-copy.json`
- `audit/phase-2-live-runtime-final-hashes.json`
- `audit/phase-2-live-runtime-adjustments.json`
- `audit/phase-2-live-secret-scan.json`
- `audit/phase-2-live-original-hash-check.json`
