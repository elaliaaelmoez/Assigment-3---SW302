# Smart Trip & Itinerary Planner

An offline-first React single-page application for organizing trip days, activities, schedules and budgets.

## Setup

1. Install Node.js (LTS).
2. Run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.
4. Run `npm run lint` to check code and `npm run build` for a production build.
5. Run `npm run preview` to preview the production build.

## Features

- Day columns and activity create, edit, delete, rename and archive actions.
- Derived duration and cost totals; warning when a day exceeds 720 minutes.
- Search and category filters synchronized to URL query parameters.
- Drag activity cards between day columns.
- Local persistence through localStorage, theme and currency preferences.
- Undo/redo history and Ctrl/Cmd+Z, Ctrl/Cmd+Y, Ctrl/Cmd+N shortcuts.
- Mock API endpoint and MSW request handlers for success, simulated 500 and 409 responses.
- Error boundary, empty states, keyboard-dismissable dialogs and live announcements.

## Seed data

The included `scripts/seedData.js` documents the 500-record seed workflow. For a browser-based seed, open DevTools console after loading the app and paste the script content; then refresh. The data is stored locally in the browser.

## Architecture & Engineering Trade-offs

The application is organized around a small set of focused components. `ItineraryBoard` coordinates the board-level interactions, while `DayColumn` renders one day and `ActivityCard` renders an individual activity. Modal components isolate editing, confirmation and conflict decisions. This hierarchy keeps each component focused and makes the itinerary easier to extend. `ActivityCard` uses `React.memo` so a card can avoid rendering when its props remain unchanged.

Trip data is held in a Context provider backed by `useReducer`. This provides a single source of truth for trip metadata, budget, day columns, activity cards and preferences. Components dispatch named actions rather than mutating state directly. Local UI state, such as modal visibility, search text and drag-over feedback, stays close to the component that owns it. Search and category filters are reflected in `URLSearchParams`, so a filtered view can be refreshed or shared without storing transient filter state in the trip itself.

The app persists the trip in localStorage after hydration. This is a deliberate lightweight offline-first choice: it avoids requiring a server or database for a single-user assignment demonstration. For larger datasets, IndexedDB would provide better structured storage. The sync service sends queued mutations to a mock endpoint. The intended optimistic workflow is to update the local interface first, then reconcile the server response; a failed request should restore the previous state and show a toast. The MSW handler can return successful responses or simulated 500/409 errors for testing.

Derived totals are calculated from activity data rather than stored separately. This prevents stale budget and duration totals after editing or moving a card. The board uses memoized selectors for filtered activities, and stable reducer actions limit unnecessary state changes. Lazy loading and true list virtualization are recommended next steps for production-scale lists; this starter keeps the implementation dependency-light and readable.

One debugging challenge is keeping the URL filter and visible cards synchronized without changing persisted trip data. The solution is to keep query and category as local state, derive the visible activity list from the global trip state, and update the browser query string whenever either filter changes. This separation makes refresh behavior predictable and avoids treating a temporary search as a permanent trip edit.

## Notes for evaluation

The assignment rubric also asks for a verified axe-core report, a React Profiler or Chrome Performance trace for 500+ cards, production build chunk evidence, and a clean Git commit history. Generate these from your own environment before submission; screenshots and audit results should reflect the actual running build.
