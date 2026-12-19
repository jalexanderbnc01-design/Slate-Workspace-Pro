# Career Engine source/runtime comparison

## Authority paths

- Visual/runtime authority: `E:\slate\slate\apps\career-engine\`
- Live URL checked: `http://127.0.0.1:3002/apps/career-engine/index.html`
- Editable foundation candidate: `E:\slate\Career-Engine-doc\`
- Excluded older scaffold: `E:\slate\Career-Engine\Career-Engine\`

## Live runtime observations

The live page loaded successfully at port 3002 with no captured page errors. Its rendered interface includes:

- Top navigation: Main UI, Interview Workspace, Career Plan, Data Steward, Profile, Columbus Jobs, Skills, XELIME System, Apps, Tasks, Flow, Media, Shopify, Clay Pipeline, Notion, Settings → APIs, Career Doc, Cover Letter, Checklist Steps, Match Score Matrix, Portfolio Site, File Browser, Data Matrix, Notes, AI Chat, Session Log, and Settings.
- Target Settings sidebar.
- XELIME Career Engine workspace with Overview, Identity, Skills, Opportunities, Job Feed, Applications, Resume, Portfolio, Portfolio Site, Development, Services, XELIME Intelligence, GitHub Center, and Analytics.
- Action Desk, Data Steward summary, Career Plan actions, transmission, storage, and export controls.
- Separate runtime artifacts for Interview Workspace, Career Plan, Data Steward, File Browser, Portfolio Site, and Document Studio.

Live artifact hashes:

- `index.html`: `5c9c1e63472fe29a4534a693ea986d67cdf754ee511ebf37d56f8a173c48b11b`
- `assets/index-4_vyJXAF.js`: `282e7adfed1e6ea10edfc8e9a0b0314ba86952bd5d1d4a482b39614ce474e67c`

## Editable candidate observations

`Career-Engine-doc/src/App.tsx` renders a `TopNav` and these six modules:

1. Career Profile
2. Job Tracker
3. Resume Builder
4. Cover Letter Builder
5. Review Center
6. Document Manager

Its `src/components/TopNav.tsx` contains the corresponding six navigation entries. The candidate source does not contain the combined Target Settings / Action Desk shell or the live Interview Workspace, Career Plan, Data Steward, File Browser, and AI Chat composition. Searches of the candidate source, its Git history/stash, and checked source-like locations did not find a matching editable implementation. The live output contains no source maps or editable TS/TSX sources.

Editable candidate hashes:

- `src/App.tsx`: `e3525d107369cdf25e9daf92cbba2d5f9648d7ad3323483812a71ba59a5a0b3d`
- `src/components/TopNav.tsx`: `13ffaf82c04b9264b80d680d3a0eb31e6b95cbe3e0cb73c3fd76fd04470306b2`

## Conclusion

**MISMATCH — do not replace or rebuild the exact live Career Engine UI from `Career-Engine-doc` alone.** The candidate is an editable foundation for the six-module Career Doc application, but it is not the source of the combined live interface shown in the reference screenshot.

No further destination replacement or rebuild was performed after this comparison. Existing destination changes remain untouched pending operator direction. The original `E:\slate` files were inspected read-only; its pre-existing Git working-tree changes were not modified.

Required resolution: provide the editable source for the combined live shell, identify another editable source root, or explicitly authorize a separate runtime-artifact composition approach. Compiled/minified output must not be treated as editable source.
