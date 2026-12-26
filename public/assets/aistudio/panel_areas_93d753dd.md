# Panel areas in ui_wireframe_dashboard_in_center.html

Line numbers refer to the current file. "Outer" means the page itself. "Inside a frame" means content in an iframe's srcdoc, which is HTML-escaped in the file.

## 1. Top bar (outer, line 644 to 645)

| Area | Id or class | What it holds |
|---|---|---|
| Header | `header` | Logo and the full-width top bar |
| Workspace tabs | `#layoutTabs` | Four white pills: Map / charts / grid, Market research, Historical research, Country comparison |
| Top right buttons | `#topRightNav` | Layout, Tools, Notes, Search |
| Layout popover | `#trp1` | Layout floating panel |
| Tools popover | `#trp2` | Holds `#toolsPanelFrame` (Trinity Finance My Apps) |
| Notes popover | `#trp3` | Notes floating panel |

## 2. Main layout row (outer, `.layout-wrapper` and `.layout-main`, line 757 to 4490)

Left to right:

| Order | Area | Id or class | Notes |
|---|---|---|---|
| 1 | Left menu | `#panel-l-menu` (`.menu-panel-left`) | Dark sidebar: workspace header, search, navigation, Favorites, Records, profile |
| 2 | Resizer | `.resizer` (line 912) | Drag to resize |
| 3 | Left side panel | `#panel-l-side` (`.sidebar-left`) | Three sections: `#lsSecA`, `#lsSecB`, `#lsSecC`, with dividers `#lsSplit1` and `#lsSplit2` |
| 4 | Resizer | `.resizer` (line 953) | |
| 5 | Center | `main` (line 956) | Holds the floating menus, the dashboard and the overlay (see section 3) |
| 6 | Resizer | `.resizer` (line 4357) | |
| 7 | Right side panel | `#panel-r-side` (`.sidebar-right`) | Three sections: `#rsSecA` (contains `#mvCtl`), `#rsSecB`, `#rsSecC`, with dividers `#rsSplit1` and `#rsSplit2` |
| 8 | Resizer | `.resizer` (line 4357) | |
| 9 | Right menu | `#panel-r-menu` (`.menu-panel-right`) | Interview tools, holds `#toolsFrame` |

## 3. Center area (`main`, outer)

| Area | Id or class | Notes |
|---|---|---|
| Left floating menu | `.floating-menu.left` (line 958) | White floating bar with five `.floating-icon` buttons. Stays on top |
| Right floating menu | `.floating-menu.right` (line 967) | Same, five icons |
| Dashboard | `.dash-embed` (line 974) | Container for the dashboard |
| Dashboard frame | `#dashFrame` | "Slate Data Atlas" multi-view dashboard. Must stay the first iframe in `.dash-embed` |
| Settings overlay | `#settingsOverlay` (line 1534 area) | Hidden until used. Holds the top bar with "Back to main dashboard", the settings page `#settingsFrame`, and the corner button |
| Profile overlay | `#profileFrame` (line 2017) | Shown inside the same overlay, opened by Jaime's card |

The overlay is placed after `#dashFrame`, so it does not change the dashboard's size.

## 4. Bottom panel (outer, `#panel-bottom`, line 4490)

| Area | Id or class | Notes |
|---|---|---|
| Bottom panel | `#panel-bottom` (`.bottom-panel`) | Fits between the side panels and follows all toggles |
| Content | `.panel-content` (line 4491) | Empty placeholder blocks |

## 5. Floating windows (outer)

| Window | Id | Notes |
|---|---|---|
| Education widget | `#eduWin` (line 4810) | Fixed window in the orange area. Holds the education iframe. Hidden until opened |
| Widget controls | `#ewControls` (line 15459) | Small buttons for the education window |
| Search panel | `#slateSearchPanel` (line 4704) | Search results list `#ssList` |
| Sticky notes | `.sn-window` (created at runtime) | Floats over the dashboard. Moved in from the education frame |
| App clones | `[data-outer-app]` (created at runtime) | Choice Board, Countdown, Essay to Slides, Finals Study Guide, Digital Flashcards, Planner, Studio Sphere. Each has a title bar and a resize grip |

## 6. Education widget (inside a frame, `#eduWin` iframe)

| Area | Id | Notes |
|---|---|---|
| Workspace | `#educationWorkspace` | Parent of the widget and the app sidecars |
| Widget shell | `#widgetShell` | Main rounded frame, 1060 px wide |
| Left rail | `.left-nav-item` buttons | Includes the settings gear (`data-section="settings"`) |
| Profile card | `#ticketCard` | Jaime Hernandez's card. Opens the profile overlay when clicked |
| Studio Sphere tray | `#bottomProfileTray` | Deep work timer. Opened from the App Library |
| Feed | `#rightFeedSection` | Scrolls inside its own column |
| App Library | `#appLibraryFullView` | "App Library • 6 Apps". Study Tools folder holds Choice Board, Essay to Slides, Countdown, Finals Study Guide, Digital Flashcards and Studio Sphere |
| Settings view | `#centerSettingsView` | In-widget settings view. Now replaced by the overlay when the gear is clicked |
| AI chat | `#educationAIView` (`#educationAIFrame`) | Right side chat |
| Sidecars | `aside[id$=Sidecar]` | `choiceSidecar`, `countdownSidecar`, `essaySidecar`, `finalsSidecar`, `flashSidecar`, `plannerSidecar`. Each opens as a floating app |

## 7. Other frames

| Frame | Id | Notes |
|---|---|---|
| Tools frame | `#toolsFrame` | Interview tools, right menu |
| Tools popover frame | `#toolsPanelFrame` | Trinity Finance My Apps |
| Settings page | `#settingsFrame` | Settings prototype |
| Profile page | `#profileFrame` | Canonical profile |

## 8. Pieces that don't belong together

Found by reading the markup and the screenshots. Not yet regrouped in the page. Each item names the pieces and the suggested fix.

1. **Several search boxes.** The left menu has "Search anything," the top right has a "Search" button, and the App Library and the feed have their own search fields. Suggested: keep one global search in the top bar and remove the rest.
2. **Two settings places.** The widget still has its own settings view, and the gear now opens the full settings page. Suggested: keep the full settings page only.
3. **Stale tooltip on Jaime's card.** The card's hover text still says it toggles the Session Timer and Projects drawer, but a click now opens the profile. Suggested: change the tooltip to "Open profile."
4. **Studio Sphere in "Study Tools."** It's a deep work timer, not a study tool. Decision: keep it where it is for now. Do not move it unless the user asks for a redesign.
5. **Mixed right side.** Dashboard controls (Choose preset, Lock, Layout manager) sit in the same side panel as the interview tools. Suggested: split them into two panels, one for the dashboard and one for interview tools.
6. **Workspace tabs next to global buttons.** The four dashboard view tabs share a bar with Layout, Tools, Notes and Search. Suggested: move the view tabs into the dashboard's own header.
7. **Empty controls.** The floating menus have ten icons that do nothing, and the bottom panel and side sections are empty placeholders. Suggested: give each icon one action or remove it.
8. **Three ways back.** The settings and profile overlay has a top button, a corner button and Esc, all doing the same thing. Suggested: keep the top button and Esc, and remove the corner button.

## 9. What each piece is focused on

Grouped by focus. Each group should be one workspace in the shell, with its own buttons and look.

- **Study (education widget).** Focus: learning. Holds the App Library, the Study Tools folder, and the feed. Its fixed 1100-pixel design width should stay inside this group.
- **Career (profile).** Focus: Jaime's career and identity. Holds the Career Engine profile. Interview tools also belong here, not in the dashboard's right panel.
- **Setup (settings).** Focus: configuration. Holds the API setup and the gear's sections.
- **Data (dashboard).** Focus: the data atlas. Holds the view tabs, the presets, Lock, Layout manager, and the data grid.
- **Unclear.** The Mintify Bites rail. Its focus has not been checked.

Mixed items to move:
- Studio Sphere is a focus timer. Keep it where it is for now. Do not move or merge it unless the user asks for a redesign.
- Interview tools sit in the dashboard's right panel. They fit the Career group.
- Dashboard controls (presets, Lock, Layout manager) sit with the interview tools. They fit the Data group only.

## 10. Long focus audit

Each piece, its focus, and what does not belong. Items marked MIXED or DUPLICATE should be split or merged when the shell is regrouped.

### Education widget (CarPlay Education Home Page Widget). Focus: study
1. Focus is study: courses, study apps, and academic tools.
2. Sections: Courses, My courses, Archived Classes, Study Apps, Study Tools, Academic Tools, Study Ecosystem, Apps.
3. Study Tools folder holds Choice Board, Essay to Slides, Countdown, Finals Study Guide, Digital Flashcards. Choice Board, Essay to Slides, Finals Study Guide, and Digital Flashcards are placeholders and may be remade later.
4. Notes: Sticky Notes, New Sticky Note, Interactive Scratchpad, Snip Saved, Screenshot, Desktop Snapshot.
5. Boards: Whiteboard, Board, Boardly UI.
6. Activity: Mind Feed, Recent Activity, Streak, Timeline.
7. Academic records: Grades, GPA, Gradebook, Course Grades.
8. Course materials: Course Files, Course Drive, Files, Classroom, Calendar.
9. Organizations: Columbus State Hub, CSCC, CSCC Library, CSCC Computer Science Club, STEM Tutoring Center, Student Organizations, Institution Page.
10. MIXED: the Jaime Hernandez card and Career Engine Task are career items inside the study widget.
11. KEEP: Studio Sphere (deep work timer) stays in the study folder for now. Do not move or merge it unless the user asks for a redesign.
12. KEEP: Countdown stays as it is for now. Do not merge it with Studio Sphere unless the user asks for a redesign.
13. MIXED: AI Chat is an AI tool inside the study widget.
14. MIXED: Job Link, Job Description, and Tailor are career tools inside the study widget.
15. DUPLICATE: Widget Settings and Widget Quick Guide repeat the settings page.
16. Appearance controls inside the widget: Banner picker, Color choice, Slider.
17. Demo control: Reset demo notes.

### Profile (Career Engine / Slate OS profile, Jaime A. Hernandez). Focus: career and identity
18. Focus is career: the canonical master profile.
19. Tabs: All, Compiled, Experience, Jobs, Notion, Projects.
20. Profile content: Headline, Summary / Bio, Verified Skills, Top Verified Skills, Open-to-Roles banner.
21. Job matching: Saved Jobs Matched, Active Search Lanes, Columbus / Remote location filter, Reset Filters, Clear Filter.
22. MIXED: Connected Data Sources, Connected Pipelines, Indexed Notion Docs, Compiled Context Packet, and Export JSON are data plumbing. They belong to the Data or Setup group.
23. MIXED: Verify Schema is a data check. It belongs with the data plumbing.
24. Editing controls: Edit Profile, Edit Summary Inline, Cancel, Reset.
25. Sharing: Share Public Card and Simulate AI Chat Update.
26. Project mentions: Slate OS and Spatial CAD tooling text sits inside the career profile.

### Settings (settings prototype). Focus: setup
27. Focus is setup: API keys and provider configuration.
28. AI providers: Gemini, OpenRouter, Ollama, LM Studio, Anthropic, Azure OpenAI, DashScope.
29. Job search sources: JSearch, Adzuna, Jooble, USAJOBS, The Muse, Remotive, Arbeitnow, Greenhouse, Lever, and Ashby boards.
30. MIXED: Job search settings (home location, remote only, minimum pay, default lane) are career preferences inside the setup page.
31. Integrations: Notion, Clay, Google Maps Platform. These overlap with Connected Data Sources in the profile.
32. Appearance: Density and Show example data. These overlap with the dashboard's own look settings.

### Dashboard (Slate Data Atlas). Focus: data
33. Focus is data: records, properties, maps, charts, and grids.
34. Data views: Dashboard, Records, Properties, All records, Map / charts / grid.
35. Analysis views: Country comparison, Historical research, Market research, UK & EU Companies, Potential Partnership.
36. Entity views: Company, People, Availability, Status.
37. Account and admin: Sub accounts, Billing, Automations, Workflows, Favorites, Notifications, Help center, Emails, Reports, Tasks.
38. DUPLICATE: Records, All records, and Properties are three ways into one record set.
39. Left menu: Menu, Sidebar, Hide left, Search anything.
40. Top right: Layout, Tools, Notes, Search, Esc also goes back.
41. Right side: Hide right, Hide layout controls, Choose preset, Lock, Layout manager.
42. MIXED: Interview tools sit in the right side panel of the data dashboard. They belong to the Career group.
43. MIXED: CarPlay Education is a link from the data dashboard into the study widget.
44. Back navigation: Back to dashboard, Esc, and the top bar button all return from the overlay.

### Mintify Bites rail (inside the dashboard file). Focus: not yet checked
45. Its icons are 28-pixel buttons. What each icon does has not been checked.

### Cross-piece duplicates
46. DUPLICATE: Search appears in four places: top right, left menu, the App Library, and the feed.
47. DUPLICATE: Settings appears in three places: the gear overlay, Widget Settings, and the appearance controls.
48. Timers appear in three places: Studio Sphere, Countdown, and the profile's Session Timer tooltip. Studio Sphere and Countdown are kept as they are.
49. DUPLICATE: Notes appear in three places: Sticky Notes, the top-right Notes button, and the Interactive Scratchpad.
50. DUPLICATE: AI appears in three places: AI Chat in the study widget, Simulate AI Chat Update in the profile, and AI providers in settings.
51. DUPLICATE: Job tools appear in four places: Job Link and Tailor in the study widget, Saved Jobs in the profile, Job search in settings, and Interview tools in the dashboard.
52. DUPLICATE: Layout appears in three places: the Layout tabs, the top-right Layout button, and the Layout manager.
53. DUPLICATE: Jaime appears in two places: the education card and the profile header.
54. DUPLICATE: Back controls appear in three places: the top bar, the corner button, and Esc.

## 11. Decisions

- Placeholder apps: Choice Board, Essay to Slides, Finals Study Guide, and Digital Flashcards. They are placeholders and may be remade later.
- Keep as is: Studio Sphere and Countdown. Do not move, merge, or redesign them unless the user asks for a redesign.

## 12. Rule for AI edits (brief to paste into any AI)

Shell rule: the shell is locked. It holds the top bar, the left and right menus, the bottom panel, the dividers, and the floating white menus. Do not edit, move, resize, or remove any of them.

Scope rule: the AI gets one panel file at a time. It edits only that file. It never gets the shell in its prompt.

Panel contract: each app fills its own box and nothing else.
- It has its own scroll. Only the feed scrolls.
- It has its own sample data.
- It never pushes, resizes, or overlaps the shell.
- It resizes with its box. Squeezing is better than clipping.

Done rule: render the result and look at it before saying it is done.

Keep rule: do not redesign an app unless the user asks. Studio Sphere and Countdown stay as they are.

## 13. Layout rule

The dashboard view is the go-to view when designing a layout. Start every layout change there, in the Data (dashboard) view, before any other view.

## 14. New UI added since the audit, and its differences

### Navigation added
54a. Home button: first icon on the Mintify Bites rail (shows when the left menu is collapsed), and a Home row at the top of the expanded left menu. Both open the camera page in the center overlay.
54b. Knowledge base button: second icon on the Mintify Bites rail, and a Knowledge base row under Home in the expanded left menu. Both open the knowledge base page in the center overlay.
54c. The center overlay now holds four pages: settings, profile, camera, and knowledge base. Only one shows at a time. The back bar, the corner button, and Esc return to the main dashboard from any of them.
54d. The Mintify Bites rail has 16 buttons: Home, Knowledge base, then the original 14.

### Camera page (Slate Vision Camera, v44). Focus: camera capture and analysis
55. Focus is the camera pipeline: photons to structured data.
56. Top tabs: Live, Inspect, Annotate, Pro Cam, and a camera selector (Slate Vision · Camera A).
57. Capture panels: Exposure, Focus, White balance, Stability, Pro Camera, Viewport Graph, and Histogram.
58. Analysis panels: Image Rec / Track, Track Inspector, Tracking Engine, Image Recognition, Face Study, and Annotations.
59. Graphs: Waveform, Motion Trajectory, and Depth Profile.
60. Controls: Shooting Menu, a shutter, EV, and ISO strip, and an A / M / S / I mode switch, plus a camera-style bottom bar.
61. MIXED: the camera page has its own top tabs and its own bottom bar, on top of the shell's top bar and rail.
62. MIXED: the camera page has its own dark style, and its own back controls are the overlay's bar.

### Knowledge base page. Focus: documents and files
63. Focus is knowledge: folders, files, and tags.
64. Tabs: Folders, Tags, and Module.
65. Left tree: General Knowledge, Onboarding, Subfolder 1, Subfolder 2, Integrations, Documents, Onboarding Design, and Team Interviews.
66. Folder cards at the top, now 150 pixels wide (was 240).
67. Files area (the orange area): the file table was replaced by the photo gallery.
68. Controls: add (+) and a sidebar toggle.
69. DUPLICATE: the knowledge base has its own search box, like the top-right Search and the left menu search.
70. Light theme inside a dark dashboard. This is the only light page in the overlay.

### Photo gallery (inside the knowledge base Files area). Focus: photos
71. Focus is photos: a library of images, with captions, favorites, and comments.
72. Top bar: Library title, Layout, Select, Delete, and + (add photos).
73. Layouts: Grid, Full bleed, Two pages, Six-up, Hero + 2, Big + stack, Mosaic, and Columns + side.
74. Bottom bar: Years, Months, Days, All Photos (zoom levels).
75. Viewer: captions, comments, favorites, and swipe or arrow navigation.
76. DUPLICATE: its Layout button repeats the dashboard's Layout button, with a different meaning.
77. MIXED: the gallery's bottom bar sits near the overlay's "Back to dashboard" corner button.
78. Light or dark follows the system setting, not the dashboard.

### Overall differences, after the new pages
79. Now five different looks in one shell: the dashboard (dark), settings (dark), profile (dark), camera (dark), and the knowledge base with the photo gallery (light).
80. Now four different kinds of overlay content: a data page, a career page, a settings page, and a camera workspace. A document page and a photo gallery share the knowledge base page.
81. Scaling differs by piece: the camera and knowledge base pages fill the overlay box, while the education widget uses a fixed design width.
82. Two "Home" meanings now exist: Home here opens the camera page, not the dashboard. The dashboard itself has no Home button.

## 15. Points where the AI updates its UI context

The AI keeps a short record of what the screen shows. It updates that record only at the points below. A point is a click, a change, or an open or close. Hovering and scrolling do not count.

### Page and overlay
83. Opening any overlay page (Home, Knowledge base, settings, profile). Update: current page.
84. Closing it with the back bar, the corner button, or Esc. Update: current page = main dashboard.
85. Collapsing or expanding the left menu (the arrow, or the rail). Update: left menu state.
86. Hiding or showing the left or right side panels (Hide left, Hide right). Update: side panel state.

### Dashboard
87. Choosing a view tab (Dashboard, Records, Map / charts / grid, and the others). Update: current view.
88. Choosing a preset in the top bar. Update: current preset.
89. Turning Lock on or off. Update: lock state.
90. Changing a panel in Layout manager or pressing a panel's Focus button. Update: current panel and its type.
91. Adding, removing, or resizing a viewport. Update: viewport list.

### Knowledge base and photo gallery
92. Selecting a folder card or a tree item. Update: current folder.
93. Switching Folders, Tags, or Module. Update: current tab.
94. Choosing a layout in the Layout sheet. Update: current gallery layout.
95. Choosing Years, Months, Days, or All Photos. Update: gallery zoom.
96. Opening, favoriting, or switching a photo. Update: current photo and its favorite state.
97. Selecting or deleting photos. Update: selected photos.
98. Adding photos with +. Update: photo count.
99. Saving a caption or posting a comment (the comment is saved only when Post or Enter is pressed). Update: caption or comments on the current photo.

### Settings and profile
100. Choosing a settings section. Update: current section.
101. Saving a provider or API setting. Update: configured providers only. Never record a key.
102. Choosing a profile tab (All, Compiled, Experience, Jobs, Notion, Projects). Update: current profile tab.
103. Changing a job filter or search lane. Update: active filters.
104. Saving an inline profile edit. Update: profile summary.

### Camera page
105. Choosing a camera tab (Live, Inspect, Annotate, Pro Cam). Update: current camera tab.
106. Changing the mode (A, M, S, I) or the exposure, ISO, or shutter. Update: current camera settings.
107. Selecting a track or a face in the tracker. Update: selected track.

### Study widget and right panel
108. Starting or stopping Studio Sphere or Countdown. Update: timer state.
109. Opening a study app from the App Library or the Study Tools folder. Update: open app.
110. Opening or closing an app in the shell. Update: list of open apps.
111. Switching an interview tools tab (Awareness, Canvas, Notebook, Questions, Documents, Knowledge, Tasks). Update: current tab.

### Rules for every point
112. Typing in a private box (Quick notes, a comment, a caption, a search field) does not update the context until the box is submitted or the user leaves it.
113. Do not record secrets, keys, or private note text. Record only the fact that a box was used.
114. If the user asks what the screen shows, answer from this record and say when it was last updated.

## 16. Home design direction

115. The Home page (the camera page) is a fast visual overview of information. A person should see the state of the system at a glance.
116. The center camera area is a visual of data, not a picture of a camera feed. It shows the data as a visual.
117. The widgets around the center are 2D data: panels, readouts, lists, and small graphs.
118. Rule: the center is the visual, and the surrounding widgets are the 2D data that explain it.

119. The center visual shows graphs, or a 3D environment, as the middle area of the Home page.
120. The center visual can change topic. Topics include a camera feed view, architecture, engineering, and a globe of data. The topic is chosen by the user, and the surrounding 2D widgets follow it.
121. Rule: the topic changes the center visual only. The shell, the widgets, and the rules in sections 1 to 15 stay the same.

## 17. Account detail panels

Three places show the account. Each must show the account detail that the next AI needs. The detail is not fixed by this file. It is whatever the next AI needs to act on the account.

122. The Jaime card panel in the education widget (the panel that opens when the Jaime Hernandez card is clicked).
123. The account at the bottom left of the left menu.
124. The profile page in the center of the main UI. It opens when the Jaime Hernandez card is pressed (the overlay's profile view).

Rules:
125. All three show the same account. Once the account name is decided, the three places must agree.
126. Open item: the bottom-left account currently shows Rico Oktananda with the email rico.oktananda1@gmail.com. The profile page shows Jaime A. Hernandez. The name for the account is not yet decided.
127. Detail is whatever the next AI needs. Pick it from the profile page first, then add anything the next AI would need that the profile page lacks.

## 18. Interview tools panel (right side): notes and saved information

128. Purpose: a panel for notes and for saving information quickly and in an organized way.
129. It is a single right-side panel. It does not mix in dashboard controls (see section 9).
130. Quick capture: one box at the top for a note, and one action to save it. Saving takes one step.
131. Organized: each saved item gets a type and a place. Types include Note, Notebook entry, Question, Document, Knowledge item, and Task.
132. Current tabs are Awareness, Canvas, Notebook, Questions, Documents, Knowledge, and Tasks. They are kept as the organizing groups for saved items.
133. Current cards are Current focus, Knowledge source, and Quick notes. Quick notes becomes the capture box.
134. The notes and saved items are private to the user. The AI records that a save happened, not the note text (see section 15, rules 112 to 113).

135. Name: the panel name is open. It can be any name that fits its purpose of notes and saved information. Working name: Notes & Saved. The name is not tied to "Interview tools" in the markup.

## 19. Settings page upgrade

136. The settings page grows by adding more categories, more settings, and more columns and rows.
137. Categories: the left list of sections. Current sections are AI providers, Job search, Appearance, and API setup. New categories are added to the list, one per topic.
138. Settings: the rows inside a category. Each row is one setting, with a label and a value. New settings are added as rows.
139. Columns: the fields shown for each row. Suggested columns are Label, Value, Source (where the value comes from), and Status (set, not set, or error).
140. Rows: the same columns for every row in a category, so each category reads as a table.
141. Rule: the page is driven by one list of categories, settings, columns, and rows, so new items are added to that list and not to the layout.
142. Rule: keys and secrets are never shown in a column. A key field shows only "set" or "not set".
143. Working categories to add, if the next AI needs them: Account (see section 17), Notes and Saved (see section 18), Layout, and Data sources.

## 20. Tools button: launcher for apps, websites, and UI points

144. The Tools button at the top right becomes a launcher. It opens apps, links to websites, and opens other points in the UI.
145. Groups in the launcher: Apps (the shell apps, such as Studio Sphere and Countdown), Websites (links the user saves), and UI points (Home, Knowledge base, settings, profile, and the dashboard views).
146. Each entry has a label, a target, and a group. A new app, website, or UI point is added as one entry, and it does not change the layout.
147. A website opens in a new browser tab, and it does not open inside the shell.
148. A UI point opens in the same place it opens from its own button (for example, Home opens the camera page in the center overlay).
149. Opening an entry from the launcher updates the AI context the same way the button does (see section 15).

## 21. Resizing and dragging

150. Improving resizing and dragging is recommended. It is a good change for the UI.
151. Scope: the panel dividers, the side panel widths, the bottom panel height, the floating windows, and the app panels that open in the shell.
152. A resized or moved panel keeps its size and place when it is reopened.
153. Resizing and dragging must not push the shell or any other panel out of place (see section 1 and section 14).

## 22. Knowledge base as a file organizer

154. The knowledge base page is a file organizer. Its job is to hold files in folders, tag them, and find them.
155. Folders: the tree on the left (General Knowledge, and its subfolders) is the folder structure. A file belongs to one folder.
156. Tags: a file can carry several tags. The Tags tab lists the tags and the files under each.
157. Files area: the orange area shows the files in the selected folder. The photo gallery sits there now (see section 14). The file list returns there when the gallery is not open.
158. Actions: add a file, move a file to another folder, rename a file, and tag a file. Each action updates the AI context (see section 15).
159. The folder cards at the top show the folders at the current level, with the count of files in each.
160. The knowledge base is the place the next AI looks first for files. Its folder and tag state is the source for the AI's file context.

## 23. Glass effect on the Home UI

161. The glass effect is an important part of the Home UI. Keep it on the Home page.
162. Glass means a translucent, blurred surface behind the panels, so the content behind shows softly through.
163. The glass applies to the Home page panels and the widgets around the center visual (see section 16).
164. The glass must not reduce readability. Text and numbers stay sharp and high-contrast on the glass.
165. Rule: the glass is a style of the panel surface only. It does not change the layout or the rules in sections 1 to 22.

## 24. Camera page widgets: tabs, resize, and expanded states

166. The camera page (opened from the Home button) holds a set of widgets. Each widget is a tile. A tile can be shown or hidden, moved, and resized.
167. Tabs: many tiles have their own tabs. Focus has Track, AI, and Stats. Color has WB, Look, and Stats. Stability has Live, Gyro, and Stats. Clicking a tab shows that tab's pane. Stats is the pane with the most detail.
168. The Exposure tile has three sizes: small (220 × 142), medium (410 × 235), and large (580 × 350).
169. Corner drag: the tile has resize handles. Dragging a handle changes its size between the small and large limits. On release, the tile snaps to the nearest named size, with a short animation.
170. At the large size, the Exposure tile shows the Saturation panel beside the exposure readings: a histogram and four small readouts (Average, Peak, High sat, Clipped). The histogram uses demo data for now. It is meant to be replaced by live camera-frame data later.
171. UNCONFIRMED: the Saturation panel is hidden at the small size in the test video. The CSS has two conflicting rules for it: one hides it except at the large size, and a later rule shows it at every size. Which rule wins at the small size is not yet confirmed.
172. Bottom analysis cards (Motion Trajectory, Depth Profile, Face Study, Head Orientation): clicking a card toggles its expanded state, and only one card is expanded at a time. UNCONFIRMED: how much bigger the expanded card becomes.
173. UNCONFIRMED: what the three-dot menu on each tile does.
174. Camera Widgets menu: it lists every widget. Clicking a row shows that widget if it is hidden, or hides it if it is showing. OPEN ALL shows every widget. HIDE ALL hides every widget. The camera page starts with every widget hidden (HIDE ALL runs at startup).
175. Keep-inside: widgets stay inside the widget area (#cameraWidgets). A widget moved or pushed past an edge is pulled back inside.
176. Open item: the Personal bar at the bottom left sits under the Motion Trajectory card. Not yet resolved.
