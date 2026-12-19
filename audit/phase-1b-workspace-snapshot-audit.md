# Phase 1B — Workspace Snapshot Service Audit

**Status: canonical service found; not connected; operator elected local-only operation.**

Operator decision recorded at `2026-12-19T16:00:56.622Z`: keep local-only and do not implement the proxy.

## Read-only verification

- `GET http://127.0.0.1:3002/api/career/workspace` returned HTTP 200 with `ok: true` and schema `slate.career-engine.workspace/1`.
- The response contained the expected workspace fields. Response values were not copied into this report.
- The response advertised `Access-Control-Allow-Origin: *`.
- No POST was performed, and the real canonical snapshot was not modified.

## Canonical implementation

- Registered from `E:/slate/server.js`.
- Loaded route: `E:/slate/server/career-engine-ai-routes.js`.
- Identical copy: `E:/slate/Slate/server/services/career-engine-ai-routes.js`.
- Route SHA-256: `8d495aac2c4c8c19d2e9eb6c7bdb8ea9225c6f305caa77101d762abdaf5cd732`.
- Snapshot file: `E:/slate/Slate/data/career-engine/workspace-snapshot.json`.
- Writes use a temporary file followed by rename.
- No authentication was found on the workspace routes, and the Slate host applies wildcard CORS to them.

## Contract

- GET success: `{ ok: true, snapshot: { schema, savedAt, data } }`.
- GET with no snapshot: HTTP 404 with `{ ok: false, error: 'No saved workspace snapshot.' }`.
- POST accepts the raw `PersistedWorkspace` JSON object and returns `{ ok: true, savedAt, bytes }`.
- The standalone Career Engine server has no workspace route. Its only callers are the fresh-profile GET and debounced POST in `apps/career-engine/src/store/CareerContext.tsx`.

## Risks found

1. Repeated failed POST requests after every state change.
2. Fresh-profile restore can race the initial local save and overwrite a canonical snapshot.
3. Empty resumes, cover letters, and sticky notes can be replaced by defaults during restore.
4. Last-write-wins writes have no versioning or conflict handling.
5. Direct browser exposure is unsafe because the canonical route has no authentication and wildcard CORS.

## Mitigation implemented in the standalone app

- Server synchronization is disabled by default with `VITE_WORKSPACE_SYNC_ENABLED=false`.
- LocalStorage remains authoritative and works without Firebase credentials.
- A one-shot restore is attempted only when synchronization is explicitly enabled.
- Local edits cancel a pending restore; empty collections are preserved.
- Failed requests are circuit-broken for the page session instead of retried after every edit.
- A server save is reported successful only after a valid JSON response with `ok: true`.
- The UI displays an honest unavailable-synchronization message.

## Proposal not implemented

A same-origin, opt-in proxy in the existing standalone Career Engine server was documented as a possible future approach, restricted to `http://127.0.0.1:3002`, with isolated snapshot storage for tests. The operator elected to keep local-only, so it was not implemented. No direct browser connection to the canonical service was created.
