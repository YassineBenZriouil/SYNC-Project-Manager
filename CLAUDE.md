# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What it is

SYNC is a project and task manager. Sign in, create projects with a custom workflow (ordered states such as To Do, In Progress, Done), invite collaborators with the project ID as a join code, and move tasks across a drag-and-drop board. Logged-out visitors get a landing site (home, features, about, login, register).

Stack: React 19, Vite 8, Tailwind 4 (`@tailwindcss/vite`), Firebase 13 (Auth + Firestore), react-router-dom v7 (`BrowserRouter`), `@hello-pangea/dnd` for the board, `react-toastify` for toasts. Strict TypeScript throughout. Deployed on Vercel as an SPA (`vercel.json` rewrites everything to `index.html`). UI follows the **YBZ Design System** (`/Users/ybz/Documents/Pro/YBZ-Design-System`, read its `DESIGN.md` before UI work).

## Commands

- `npm run dev` — Vite dev server
- `npm run typecheck` — `tsc --noEmit` on `tsconfig.json` (`src/`) and `tsconfig.node.json` (`vite.config.ts`, `eslint.config.ts`)
- `npm run lint` — ESLint flat config (`eslint.config.ts`, loaded through `jiti`)
- `npm run build` — typecheck, then `vite build` to `dist/`
- `npm run preview` — serve the production build

**Gate before every commit:** `npm run build` passes (it includes the typecheck) and `npm run lint` reports **0 errors**. Don't add new warnings. No test runner exists; add Vitest if tests are introduced.

## Hard rules

- **TypeScript only, zero JavaScript.** No `.js`/`.jsx`/`.mjs`/`.cjs` anywhere outside `node_modules/` and `dist/`, configs included (`vite.config.ts`, `eslint.config.ts`). Strict mode plus `noUnusedLocals`/`noUnusedParameters`; no `any` (use `unknown` and narrow; `utility/errors.ts` has `getErrorMessage`/`getErrorCode`).
- **Everything on `main`, never branches.** No `git checkout -b`, `git switch -c`, `git branch <name>`, no worktree isolation for agents. Parallel agents don't commit; the main session commits each task on `main`.
- **`.env` is untracked** (`.gitignore` ignores `.env` and `.env.*` except `.env.example`). Document new variables in `.env.example` (empty values) and declare them in `src/vite-env.d.ts`. Vars are `VITE_*`: the Firebase web config plus `VITE_PROJECT_NAME_SHORT` (brand name). Never commit real values.
- **Never put the user's email (or any personal address) in the repo**: code, docs, rules, fixtures or commit messages.
- **Agent dev servers:** don't use ports 3000 or 5173 (the user's own servers run there); pass e.g. `npm run dev -- --port 5288 --strictPort`. Stop only the process you started (by PID); never broad `pkill`/`killall` on node or vite.

## Architecture and file map

`src/main.tsx` mounts `BrowserRouter` + `App`. `App.tsx` reads `useAuth()`: while Firebase restores the session it shows a loader, then lazy-loads **one of two layouts**, each its own chunk (visitors never download the dashboard and vice versa). It also mounts the single `ToastContainer` (bottom centre, instant in, short fade out) and imports `style/useTheme` once to start the theme store.

- `layouts/landingLayout.tsx` — `Header` + routes `/`, `/about`, `/features`, `/login`, `/register`, `/logout`, `*` → Home + `Footer`
- `layouts/dashboardLayout.tsx` — `site/nav.tsx` (fixed 200px sidebar on desktop, bottom tab bar on phones) + dashboard routes: `/` (`xhome`), `/xprojects`, `/tasks` (`tasksIndex`), `/xaddproject`, `/xeditproject/:projectId`, `/xdeleteproject/:projectId`, `/xjoinproject`, `/xtasks/:projectId` (the board), `/xaddtask/:projectId`, `/xedittask/:taskId`, `/xdeletetask/:taskId`, `/xtaskinside/:taskId`, `/notallowed`. The page is the one scroll container (keeps DnD simple).
- `landing/` — `home.tsx` (hero with `components/heroThreads.tsx`), `features.tsx`, `about.tsx`, `sections.tsx`, `boardPreview.tsx` (static board mock)
- `auth/` — `authShell.tsx` (shared auth card), `login.tsx`, `register.tsx` (creates the Auth user and its `Users/{uid}` doc), `logout.tsx`
- `site/` — dashboard pages: `xhome.tsx` (welcome banner with `components/homeGrid.tsx`, counts, favourites), `xprojects.tsx`, `xtasks.tsx` (board, `DragDropContext`), `tasksIndex.tsx`, `projects/x*.tsx` (add/edit/delete/join/card), `tasks/x*.tsx` (add/edit/delete/card/detail), `nav.tsx`, `notAllowed.tsx`
- Loading model: never content → loader → content. `layouts/loaders.ts` preloads layout chunks once (in parallel with auth); `App.tsx` shows one `DashboardBoot` skeleton for both auth and Suspense, chosen by the UI-only `localStorage["sync-shell"]` hint (never for auth). `site/ui/resource.ts` `useResource(key, fetcher, peek?)` keeps last data per page so revisits render instantly and refresh quietly; skeleton only when there is no data; `invalidateResources()` after writes — never `window.location.reload()`. Page skeletons live in `site/ui/skeletons.tsx` (`formShapes.ts` for forms). The board route (`xtasks`) is lazy.
- `site/ui/` — dashboard primitives: `pageHeader` (one headline per page, meta, actions, back link), `emptyState`, `confirmCard` (destructive confirm), `formFooter` (Cancel ghost + one primary), `workflowPicker` (ordered state toggles)
- `components/` — `icon.tsx` (Lucide-path outline icons, 1.75 stroke, `currentColor`; "on" = heavier stroke, never fill; no emoji), `heroThreads.tsx` / `homeGrid.tsx` (theme-aware wrappers), `reactbits/Threads.tsx`, `reactbits/ShapeGrid.tsx` (vendored)
- `connection/` — **all Firestore/Auth access goes here**: `authDB.ts` (`signOutUser`, legacy mirror), `userDB.ts` (current uid/path/email, creator/member checks, dashboard counts), `projectDB.ts` (CRUD, scoped search, join, favourites, workflow, delete-with-tasks), `tasksDB.ts` (CRUD, board query, `changetaskstate`). Helpers return typed data or `MutationResult` / `"NA"` (not allowed). `cache.ts` (`cached(key, ttl, fn)` with in-flight dedupe, `prime`/`peek`/`invalidate`; 30 s TTL) backs all reads — **every write must invalidate the keys it affects**. `userDB.ts` is the hub for cached reads (`getProject`, `getProjectTasks`, `getUserProjects`, `peek*`). `prefetch.ts` (`prefetchDashboard`/`prefetchBoard`/`prefetchTask`, called on auth resolve and hover). `profileDB.ts` lazy-loads Firestore for register/logout.
- `hooks/useAuth.ts` — the auth store (below)
- `connection/app.ts` — `initializeApp` + `getAuth` only (keeps Firestore out of the entry/landing chunks; auth pages and `useAuth` import from here)
- `firebase.ts` — Firestore with `persistentLocalCache` (multi-tab, memory fallback); exports `app`, `auth`, `db`
- `types.ts` — Firestore model types (`User`, `Project`, `Task`, `WithId`, `NewProject`, `NewTask`, `ProjectUpdate`, `TaskUpdate`, `MutationResult`, `NotAllowed`, path types `UserPath`/`ProjectPath`). Keep in step with `firestore.rules`.
- `static/` — landing `header.tsx`, `footer.tsx`
- `utility/` — `btn.tsx` (`Btn`/`BtnLink`: primary | ghost | plain | danger), `brand.tsx` (`SyncMark`, `Brand`), `loading.tsx` (`SkeletonText`, `SkeletonBlock`, `SkeletonRegion`, `Spinner`; no progress bar), `toast.ts` (`customToast`), `errors.ts`
- `style/` — `index.css` (imports Tailwind + tokens + theme, base layer, shared classes: `btn*`, `field`, `label`, `help`, `error-text`, `card`, `divider`, `eyebrow`, `chip`, `chip-toggle`, `link`, `page`, `page-title`, `nav-row`, `spinner`, `skeleton` (flat grey, opacity pulse, stops under reduced motion), board drag styles, toast classes), `ybz-tokens.css` and `ybz-theme.css` (**copied unchanged** from `YBZ-Design-System/dist/css/tokens.css` and `dist/tailwind/theme.css`; never edit, re-copy to update), `useTheme.ts`, `themeBtn.tsx`
- `vite.config.ts` — Rolldown `build.rolldownOptions.output.codeSplitting.groups` with priorities (firebase-core 50, vendor 40, firestore-re2js 35, firebase-auth/firestore 30, dnd 20). Don't use `manualChunks` (on Vite 8 it drags dependencies into the matched chunk). Entry must not pull Firestore or dnd; check `dist/` after adding heavy deps.
- Root: `index.html` (inline pre-paint theme script), `public/sync.svg`, `firestore.rules`, `.env.example`, `vercel.json`

## Auth model

- Firebase Auth is the source of truth. `useAuth()` is a `useSyncExternalStore` over **one** app-wide `onAuthStateChanged` subscription, returning `{ user, loading }`. Render a loader while `loading` so returning users don't flash the landing page.
- Async data code gets the user via `connection/userDB.ts` (`getCurrentUserUID`, `getCurrentUserPath`, `getCurrentUserEmail`).
- Log out only through `signOutUser()` (`connection/authDB.ts`): it calls `signOut(auth)` and clears the mirror. Removing the localStorage key alone leaves the Firebase session alive.
- `localStorage["loggedInUser"]` (the email) is a **legacy compat mirror** written by `syncLegacyLoggedInUser`. Nothing in `src/` reads it any more; never use it for auth decisions, and don't add new readers.

## Firestore data model

Cross-document references are plain **path strings**, not `DocumentReference`s, with an inconsistent leading slash that existing data and queries rely on:

- `Users/{uid}` — `userName`, `email`, `Fav?: string[]` (favourite project IDs). Written on registration.
- `Projects/{id}` — `projectName`, `description`, `workflow: string[]` (ordered; first = initial task state), `creator: "/Users/{uid}"`, `collabs?: "/Users/{uid}"[]`, `createdAt` (written as `Date`, read as `Timestamp`), legacy `tasks?`. The project ID is the invite code.
- `Tasks/{id}` — `taskName`, `description`, `dueDate` (`"YYYY-MM-DD"`), `details`, `steps: string[]`, `creator: "/Users/{uid}"`, `project: "Projects/{id}"` (no leading slash), `state` (a workflow name), `createdAt`, `EditedBy?: email | null`.

Membership = creator or in `collabs`. Project lists query `where("creator", "==", me)` and `where("collabs", "array-contains", me)`; the board queries `where("project", "==", "Projects/{id}")`.

**`firestore.rules` is an untested draft.** It is not deployed automatically (`firebase deploy --only firestore:rules`). The board's task query only passes because the Tasks read rule does a `get()` on the parent project to check membership; Firestore must be able to prove that for the whole query, which is easy to break. **Run it in the Firestore emulator (all list queries, join/leave, board drag, delete-project cascade) before deploying.** When adding a field, update `types.ts`, the rules' `hasOnly` lists and the header comment together.

## Design rules

- YBZ tokens only, black/white/greys. `#ff3b30` only for errors and destructive actions (`btn-danger` is outlined, never filled). No accent colours, gradients, glows or shadows. System font stack only.
- Use the token-backed Tailwind utilities (`bg-bg-page`, `bg-surface-card`, `text-text-muted`, `border-border-subtle`, `md:pl-sidebar`, ...). Never `dark:` variants, raw hex or opacity-faded colours in components.
- **One shared theme store** (`style/useTheme.ts`): `localStorage.theme` = `dark | light | auto` (dark default), effective theme is the `.light` class on `<html>`, applied pre-paint by `index.html`. Every consumer calls `useTheme()`; never create a second theme state. `readToken()` reads CSS variables for canvas/WebGL colours.
- Motion is restrained: instant route changes, hover ~150ms, nothing over 300ms, no entrance animations or hover lifts. Token durations drop to 0 and loops stop under `prefers-reduced-motion`.
- **React Bits exceptions** (the only decorative motion): Threads (landing hero only, WebGL2) and ShapeGrid (dashboard Home banner only, canvas 2D). Each is vendored with its exception, limits and reduced-motion behaviour documented in the **file header**. Both are monochrome from theme tokens, re-read on theme change, aria-hidden decoration, and freeze to a still frame under reduced motion. Keep fixes in the wrappers (`heroThreads.tsx`, `homeGrid.tsx`); the vendored files stay close to upstream. Adding another exception needs the same header and user sign-off.

## Dependency rules

- `npm install` must finish with **0 vulnerabilities and no peer-dependency warnings**. Never use `--legacy-peer-deps` or `--force` to hide them.
- Keep TypeScript on a version `typescript-eslint` supports (currently `~6.0`); check its supported range before bumping either.
- react-router-dom stays on **v7**; the v8 migration is a separate follow-up.
- `allowScripts` in `package.json` approves install scripts by exact version (`@firebase/util`, `fsevents`, `protobufjs`). Upgrading any of these changes the version key, so re-approve deliberately; don't blanket-allow.
- `overrides` pins `@grpc/grpc-js` (Firestore's Node-only dependency) to a patched version; keep it until Firebase ships a fixed one.

## Known follow-ups

- 7 lint warnings (`@eslint-react/no-array-index-key` in task steps, a `use-state` naming warning in `xedittask.tsx`, `set-state-in-effect` in `static/header.tsx`, and others; see `npm run lint`).
- `eslint-plugin-react-hooks` v7's React Compiler rules are not enabled (only `rules-of-hooks` and `exhaustive-deps`). Enabling them would flag the refs in `ShapeGrid`/`Threads` and the header's setState-in-effect; adopt deliberately.
- react-router v8 migration.
- Emulator test suite for `firestore.rules`, then deploy.
