Smart Trip & Itinerary Planner

An offline-first single-page app for planning trips, built with React, Vite and Tailwind CSS. It has real-time budget and schedule rollups, custom drag-and-drop, URL-synced filters, undo/redo, and optimistic updates backed by Mock Service Worker (MSW), including rollback and conflict resolution.

Features
Day columns: add, rename inline, archive (with confirmation).
Activity cards: title, notes, duration (minutes), estimated cost, category tags. Add, view/edit in a modal, delete (with confirmation).
Rollups: each day shows total duration and cost in the chosen currency (L.E., USD, EUR). Days over 12 hours show an "Overpacked Day" warning. The header shows total spend against a configurable budget with an over-budget announcement.
Filters: search text and tag, synced to the URL (?tag=Food&q=museum) without touching stored trip data.
Drag and drop: native HTML5 API. Reorder inside a day or move between days. Keyboard alternatives: a "move to day" select on each card, and Alt+Left/Right on a focused card title.
Shortcuts: Ctrl/Cmd+Z undo, Ctrl/Cmd+Y redo, Ctrl/Cmd+N quick-add. They are ignored while typing in form fields.
Offline-first: data is stored in localStorage and the app works fully offline.
Sync: optimistic updates, MSW with latency and toggleable HTTP 500/409, rollback on failure, conflict modal, and a persisted offline queue that flushes on the online event and every 30 seconds.
Performance: React.memo cards, stable callbacks, useMemo rollups, custom windowing for columns over 30 cards, and lazy-loaded modals.
Accessibility: focus-trapped dialogs with ESC to close, ARIA labels and roles, and aria-live announcements for budget, filters and moves.
Setup

Requires Node 18 or newer.

bash
npm install
npm run dev

Open the URL Vite prints, usually http://localhost:5173.

If public/mockServiceWorker.js is missing, run npx msw init public/ --save.

Script	Purpose
npm run dev	Start the dev server
npm run build	Production build (shows code-split chunks)
npm run lint	ESLint (react + jsx-a11y), must report 0 errors
npm run preview	Serve the production build
npm test	Run the axe-core accessibility test
Seeding the 500+ activity dataset

Click Seed 500 (dev) in the toolbar. It adds 520 realistic activities spread across the active days, so each column holds more than 30 cards and windowing turns on. To see the same data as JSON, run node scripts/seedData.js.

Trying sync failures

Use the Mock server select in the toolbar:

OK: requests succeed after a simulated delay.
HTTP 500: the optimistic change is reverted and a Toast appears.
HTTP 409: the conflict modal opens so you can keep your version or use the server's.

To test offline mode, switch the browser to Offline in DevTools, make edits (the "Pending sync" counter rises), then go online again.

Project structure
src/
  components/  ItineraryBoard, DayColumn, ActivityCard, ActivityDetailModal,
               ConflictModal, Header, Toolbar, ConfirmDialog, InlineEditor,
               ErrorBoundary, Toast
  context/     TripProvider.jsx, tripReducer.js
  mocks/       handlers.js (MSW handlers), browser.js (worker setup)
  services/    api.js (fetch client), storage.js (localStorage)
  utils/       validators.js, helpers.js, useFocusTrap.js
  App.jsx, main.jsx
scripts/seedData.js
tests/axe.test.jsx
docs/          accessibility, performance and build artifacts
Architecture & Engineering Trade-offs

Component hierarchy. main.jsx wraps ErrorBoundary > TripProvider > App. App owns the URL-derived filter state and global shortcuts, and renders Header, Toolbar and ItineraryBoard. The board maps non-archived days to DayColumn components, which render memoized ActivityCards. ActivityDetailModal and ConflictModal are lazy-loaded, and ConfirmDialog is shared by every destructive action. Transient UI state such as the open modal, drag-over highlight, theme, currency and toast lives in useState, so global context only carries trip data and sync status.

State and URL synchronization. All trip data changes only through tripReducer. Every mutation pushes a snapshot of {trip, days, activities} onto a bounded history stack, which gives multi-level undo and redo. A useEffect persists state to localStorage after hydration. Search text and the tag filter are initialized from URLSearchParams, written back with history.replaceState, and kept in step with back/forward through a popstate listener. Filters are derived values and never enter the reducer, so opening a shared filtered URL cannot change stored data. The trade-off is that undo does not cover filter changes, which I think is the right behavior.

Optimistic UI and rollback. mutate() records the previous version of the affected entity, dispatches immediately so daily and trip totals update at once, and appends a change to a persisted queue. flush() drains the queue serially against an MSW handler with simulated latency. On HTTP 500 the entity is restored from the recorded copy and a Toast explains why. Only the failed change is reverted, not the whole board. On HTTP 409 flushing pauses and ConflictModal shows a field-by-field comparison: "Keep My Version" resends with a force flag, and "Use Server Version" replaces the local entity. While offline the queue simply waits, then flushes on the online event or the 30-second timer. Last-write-wins is the default, and conflicts only appear when the server reports a version mismatch. The cost is that reverting a single entity can leave it in a different list position than before.

Performance. ActivityCard is wrapped in React.memo, and onEdit, onMove, onDelete, onDragStart and onDropOn are stabilized with useCallback, so editing one card does not re-render its siblings. Column totals use useMemo. Columns with more than 30 visible cards use custom windowing: fixed-height rows are absolutely positioned inside a spacer, and only the slice near scrollTop is mounted, which keeps the DOM small with 500+ cards. The two modals are separate chunks, which keeps them out of the initial bundle.

A UI debugging challenge. Dropping a card onto another card first reordered it and then moved it again to the end of the column. Both the card and its parent column handled the same drop event, because the event bubbled up. Calling stopPropagation in the card's onDrop fixed it, so the column handler now only runs for drops on empty space.

Documentation artifacts (docs/)
axe-report.json: result of the automated axe-core run (npm test) on the board, the seeded dataset and the open modal.
accessibility-audit.md: audit notes. Add the browser axe DevTools or Lighthouse screenshot here.
performance-analysis.md: render-bottleneck analysis for the 500+ card dataset. Add the React Profiler or Chrome Performance screenshot here.
build-output.txt: npm run build output showing the code-split chunks.
Limitations
The automated axe run uses jsdom, which cannot compute color contrast, so contrast needs a browser check.
Storage uses localStorage, not IndexedDB.
The seed button writes locally and does not sync to the mock server.
