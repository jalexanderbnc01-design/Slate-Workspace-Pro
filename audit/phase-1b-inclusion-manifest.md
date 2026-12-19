# Phase 1B — Source Inclusion Manifest (Approval Required)

**Status: OPERATOR DECISION — KEEP ALL PENDING; no source files have been copied.**

Operator decision recorded at `2026-12-19T16:00:56.622Z`: keep all source inclusion pending and keep the application local-only. The canonical proxy was not implemented.

Exact per-file paths, sizes, SHA-256 hashes, dependency closure, and scan flags are in `phase-1b-inclusion-manifest.json`.
This manifest contains no personal values or credentials. Flagged files require scrubbing or explicit approval before copying.

## Copy candidates

| Entry | Source | Status | Privacy / integration |
|---|---|---|---|
| Interview Workspace — editable v2.3.0 source | `E:/slate/exports/Career-Engine-v230-verify/apps/career-doc/src/interview` | PENDING_OPERATOR_APPROVAL_NOT_COPIED | MANUAL_PRIVACY_REVIEW_REQUIRED_BEFORE_COPY. After approval, copy into a separate Career Engine source area and wire the existing mount/config explicitly. No tab integration. |
| Career Plan / Career Progression — editable v2.3.0 source | `E:/slate/exports/Career-Engine-v230-verify/apps/career-doc/src/career-plan` | PENDING_OPERATOR_APPROVAL_NOT_COPIED | MANUAL_PRIVACY_REVIEW_REQUIRED_BEFORE_COPY. After approval, copy the manifest files and included shared source closure; preserve the existing data model. No UI redesign or tab integration. |
| Data Steward — editable v2.3.0 source | `E:/slate/exports/Career-Engine-v230-verify/apps/career-doc/src/steward` | PENDING_OPERATOR_APPROVAL_NOT_COPIED | MANUAL_PRIVACY_REVIEW_REQUIRED_BEFORE_COPY. After approval and privacy review, copy into a separate source area. Do not copy private databases, credentials, or runtime data. |
| Portfolio Site — standalone editable HTML | `E:/slate/exports/Career-Engine-v230-verify/public/apps/career-engine/portfolio-site` | PENDING_OPERATOR_APPROVAL_NOT_COPIED | PERSONAL_CONTACT_DATA_PRESENT_SCRUB_OR_EXPLICIT_APPROVAL_REQUIRED. Static hosting or a separately approved future iframe tab. Do not use generated index.html or bundled viewer.html as editable source. |
| Grid panels / resizable layout HTML prototype | `E:/slate/slate/apps/career-engine` | PENDING_OPERATOR_APPROVAL_NOT_COPIED | MANUAL_PRIVACY_REVIEW_REQUIRED_BEFORE_COPY. Reference editable panel logic; copy requires privacy review and separate integration design. |
| Preset panels / resizing HTML prototype | `E:/slate/slate/apps/career-engine` | PENDING_OPERATOR_APPROVAL_NOT_COPIED | MANUAL_PRIVACY_REVIEW_REQUIRED_BEFORE_COPY. Reference editable resize/preset logic; private document reference requires scrubbing or explicit approval. |

## Reference only — not approved for copy

- Slate shell grid, docking, resizing, window-management, and saved-layout files are references only. Do not copy the complete shell, dock, window manager, or backend.
- Knowledge Browser / File Browser 3D and related React portfolio files require provenance, dependency, and privacy review.
- Generated/minified Career Engine bundles and generated Portfolio index.html / bundled viewer.html are excluded as editable sources.

## Workspace snapshot service

The canonical service exists at `http://127.0.0.1:3002/api/career/workspace`, but it is not connected. It has no authentication and the Slate host applies wildcard CORS to these routes. Direct browser exposure and writes to the real snapshot are not approved.

A same-origin, opt-in server-side proxy with isolated snapshot storage was documented as a possible future approach, but the operator elected to keep local-only. The standalone app reports synchronization unavailable and retains local-only persistence without repeated failed requests.

## Future approval required

The operator elected to keep all candidates pending in this phase. Any future copy requires explicit approval after privacy disposition. Approval does not authorize UI redesign, tab integration, dependency installation, original-Slate changes, GitHub push, or Phase 2.
