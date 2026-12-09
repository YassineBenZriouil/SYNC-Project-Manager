<div align="center">

<img src="docs/media/icon.png" alt="SYNC icon" width="112" height="112" />

# SYNC

**Every project, in sync.**

A calm project manager for small teams: create a project, bring people in with a code, and move work across one shared board.

**[ybz-sync.vercel.app](https://ybz-sync.vercel.app)**

<p>
  <img alt="React 19 and TypeScript" src="https://img.shields.io/badge/React_19-TypeScript-111111?style=flat-square" />
  <img alt="Vite 8" src="https://img.shields.io/badge/build-Vite_8-111111?style=flat-square" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/style-Tailwind_4-111111?style=flat-square" />
  <img alt="Firebase Auth and Firestore" src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-111111?style=flat-square" />
  <img alt="Dark and light" src="https://img.shields.io/badge/dark_%26_light-themes-111111?style=flat-square" />
  <img alt="Hosted on Vercel" src="https://img.shields.io/badge/hosted_on-Vercel-1d1d1f?style=flat-square" />
</p>

<p>
  <a href="#highlights">Highlights</a> ·
  <a href="#features">Features</a> ·
  <a href="#see-it-in-action">See it in action</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#deploying">Deploying</a> ·
  <a href="#roadmap">Roadmap</a>
</p>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hero-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/media/hero-light.png" />
  <img src="docs/media/hero-dark.png" alt="SYNC's landing page: the headline Every project, in sync., a short pitch, Get started and Log in buttons, and a field of fine flowing lines across the lower half" width="100%" />
</picture>

</div>

<br />

SYNC is a web app for running small projects together. Each project is a board: its columns are the workflow you pick when you create it (To Do, In Progress, In Review, Done, or whatever order your team works in), and its cards are tasks with a due date, details and a checklist of steps. Share the project's code with a teammate and they're on the same board. Drag a card to the next column and SYNC saves it and notes who moved it. Accounts and data live in Firebase Authentication and Cloud Firestore.

<br />

## Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>One board per project</h3>
      Open a project and the state of the work is the first thing you see: one column per workflow state, with a count on each.
    </td>
    <td width="50%" valign="top">
      <h3>Drag to move work</h3>
      Pick a card up with the mouse, a finger or the keyboard and drop it in another state. The board updates at once and rolls back if the save fails.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>Join with a code</h3>
      Every project has a code. Copy it from the project card, send it, and your teammate pastes it once to join. No invitations to manage.
    </td>
    <td valign="top">
      <h3>Your workflow, in order</h3>
      Choose the states your team actually uses, in the order work moves through them. New tasks start in the first one.
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <h3>Calm in dark and light</h3>
      Built on the YBZ Design System: black, white and greys, Apple-HIG spacing and the system SF Pro typeface. The landing page opens with slow flowing threads and the dashboard home with a quiet drifting grid (both from React Bits); everything else stays still.
    </td>
  </tr>
</table>

<br />

## Features

### Projects

- **Create a project** with a name, a description and a workflow picked from To Do, In Progress, Testing, In Review, Done and Archived, in the order you click them (at least two).
- **Projects page** with every project you created or joined, each card showing when it was created, its description and its workflow as a row of chips. Click a project card to open its board.
- **Search** projects by name or description.
- **Copy the project code** from the card, and **join** a project by pasting a code you were sent.
- **Favourites:** star a project and it's pinned in the sidebar (or the Account sheet on phones), one click from its board.
- **Edit or delete** a project. Only its creator can; anyone else is sent to a "not allowed" page. Deleting a project deletes its tasks first.

### The board

- **Columns** follow the project's workflow, each with a task count and a "Drop a task here" target when empty.
- **Drag and drop** between columns with `@hello-pangea/dnd`: mouse, touch, or keyboard (focus a card, <kbd>Space</kbd> to lift, arrow keys to move, <kbd>Space</kbd> to drop).
- **Task cards** show the name, a short description, the due date, the number of steps and who moved the card last, with quick View, Edit and Delete buttons.
- **Search** the board's tasks by name or description.
- The **Tasks** tab reopens the last board you used, or lists your boards to pick from.

### Tasks

- **New task** with a name, a short description, a due date, longer details and a checklist of steps you can add and remove.
- **Task page** with the current state, the due date, description, details, who last moved it, and the numbered steps.
- **Edit or delete** a task you created.

### Your account and the app

- **Sign up** with a name, email and password, and **log in** with email and password (Firebase Authentication). Your session is restored when you come back, without a flash of the landing page.
- **Home** greets you with your totals (projects, tasks, members across your projects) and shortcuts to Projects, your board and joining with a code.
- **Navigation:** a fixed 200px sidebar on desktop, and a bottom tab bar (Home, Projects, Tasks, Account) on phones.
- **Landing site** for visitors: home, features and about pages, with log in and sign up.
- **Dark and light themes**, dark by default, switched from the sidebar, the Account sheet or the landing header, and applied before the first paint.
- **Reduced motion respected:** the decorative backgrounds freeze to a still frame and transitions drop to zero.
- **Quick to load and to come back to:** while data loads, each page shows a grey skeleton in its own shape (no progress bar, no full-page reloads, and no content swapped back to a loader). Pages you've already opened show their last data straight away and refresh quietly, and the first download leaves out Firestore and the drag-and-drop library until a page needs them.

<br />

## See it in action

<img src="docs/media/demo.gif" alt="A 25-second walkthrough in the dark theme: the landing page with its flowing threads, logging in, the dashboard home with its drifting grid, opening the Website relaunch board from the sidebar favourites, then dragging three cards one column to the right" width="100%" />

<div align="center">
  <sub>Landing, log in, dashboard and three cards moved across the board in 25 seconds. <a href="docs/media/demo.mp4">Watch it as MP4</a>.</sub>
</div>

<br />

<table>
  <tr>
    <td colspan="2" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/board-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/board-light.png" />
        <img src="docs/media/board-dark.png" alt="The Website relaunch board: four columns, To Do, In Progress, In Review and Done, holding eight task cards with due dates, step counts and who moved them last" width="100%" />
      </picture>
      <br /><b>The board.</b> Your workflow as columns; drag a card to move it.
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/home-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/home-light.png" />
        <img src="docs/media/home-dark.png" alt="Dashboard home: a Good evening banner over a faint square grid, Join with a code and New project buttons, totals for projects, tasks and members, and three shortcut cards" width="100%" />
      </picture>
      <br /><b>Home.</b> Your totals and the next thing to do.
    </td>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/projects-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/projects-light.png" />
        <img src="docs/media/projects-dark.png" alt="Projects: a search field and four project cards, each with a star, its creation date, description, workflow chips, and copy code, edit and delete buttons" width="100%" />
      </picture>
      <br /><b>Projects.</b> Star, copy the code, edit or open the board.
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/task-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/task-light.png" />
        <img src="docs/media/task-dark.png" alt="The Onboarding flow task: an In Progress chip and its due date, the description, details and who last moved it, then five numbered steps" width="100%" />
      </picture>
      <br /><b>A task.</b> Details, due date and the steps to done.
    </td>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/add-project-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/add-project-light.png" />
        <img src="docs/media/add-project-dark.png" alt="New project form: name Brand refresh, a description, and the workflow picker with To Do, In Progress, In Review and Done numbered 1 to 4 in the order chosen" width="100%" />
      </picture>
      <br /><b>New project.</b> Pick the workflow in the order work moves.
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/login-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/login-light.png" />
        <img src="docs/media/login-dark.png" alt="The log in page: email and password fields in a card, a Log in button and a link to create an account, under the landing header" width="100%" />
      </picture>
      <br /><b>Log in.</b> Email and password, with Firebase Authentication.
    </td>
  </tr>
</table>

### On a phone

<table>
  <tr>
    <td align="center"><img src="docs/media/mobile-dark.png" alt="The Website relaunch board on a phone, dark theme: the New task button, search, the To Do column stacked vertically, and the bottom tab bar with Tasks selected" width="260" /><br /><sub>Board, dark</sub></td>
    <td align="center"><img src="docs/media/mobile-light.png" alt="The same board on a phone in the light theme" width="260" /><br /><sub>Board, light</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/media/mobile-landing-dark.png" alt="The landing page on a phone, dark theme: the headline, Get started and Log in, and the flowing threads below" width="260" /><br /><sub>Landing, dark</sub></td>
    <td align="center"><img src="docs/media/mobile-landing-light.png" alt="The landing page on a phone in the light theme" width="260" /><br /><sub>Landing, light</sub></td>
  </tr>
</table>

<sub>Screenshots and the demo use sample projects and tasks with placeholder addresses, served from a local mock of the data layer. No real accounts or data are shown.</sub>

<br />

## Getting started

### Prerequisites

- **Node.js** `^20.19` or `>=22.12` (what Vite 8 needs), and npm.
- A **Firebase** project with **Authentication** (the Email/Password provider turned on) and **Cloud Firestore**.

### Set up

```bash
git clone https://github.com/YassineBenZriouil/SYNC-Project-Manager.git
cd SYNC-Project-Manager
npm install
cp .env.example .env
```

Fill `.env` with your Firebase web app config (Firebase console → Project settings → Your apps → Web app). `.env` is git-ignored; only `.env.example` is committed.

```bash
# .env.example
VITE_PROJECT_NAME_SHORT=

VITE_API_KEY=
VITE_AUTH_DOMAIN=
VITE_PROJECT_ID=
VITE_STORAGE_BUCKET=
VITE_MESSAGING_SENDER_ID=
VITE_APP_ID=
VITE_MEASUREMENT_ID=
```

Then publish the security rules to your project (see [Firestore rules](#firestore-rules)).

### Run

```bash
npm run dev
```

Vite prints the local address (http://localhost:5173 by default).

### Build

```bash
npm run build     # type-check, then a production build in dist/
npm run preview   # serve the production build locally
```

### Check

```bash
npm run typecheck   # tsc on src/ and on the config files
npm run lint        # ESLint (flat config in eslint.config.ts)
```

There's no test runner yet.

<br />

## Configuration

| Variable | What it is |
| --- | --- |
| `VITE_API_KEY`, `VITE_AUTH_DOMAIN`, `VITE_PROJECT_ID`, `VITE_STORAGE_BUCKET`, `VITE_MESSAGING_SENDER_ID`, `VITE_APP_ID`, `VITE_MEASUREMENT_ID` | Your Firebase web app config, read in `src/firebase.ts`. |
| `VITE_PROJECT_NAME_SHORT` | Short product name, declared in `src/vite-env.d.ts`. Optional. |

The Firebase web config is not a secret: it ships in the browser bundle. What protects your data is the Firestore security rules, so deploy them before you put real data in.

<br />

## Architecture

A single-page React app with no server of its own. The browser talks to Firebase directly: Authentication for accounts, Firestore for projects and tasks.

`App.tsx` shows a page-shaped skeleton while Firebase restores the session (the layout chunk downloads at the same time), then renders one of two lazy-loaded layouts, each in its own chunk: the **landing layout** for visitors (header, landing pages, log in, sign up, footer) or the **dashboard layout** for signed-in people (sidebar or tab bar, and the app pages). Visitors never download the dashboard, and signed-in people never download the landing pages. The board page and its drag-and-drop library are a further chunk, preloaded when the dashboard is idle or a board link is hovered. Vendors are split further in `vite.config.ts` (Firebase Auth, Firestore, Firebase core, drag and drop, everything else), keeping every chunk under 500 kB; the entry and the landing pages don't include Firestore.

The signed-in user comes from `hooks/useAuth.ts`: one app-wide `onAuthStateChanged` subscription read with `useSyncExternalStore`. All Firestore and Auth calls go through `src/connection/`.

**Loading and caching.** Reads go through a small request cache (`connection/cache.ts`): results are kept for 30 seconds, identical requests in flight are shared, and every write invalidates the keys it touches. The dashboard's data is prefetched as soon as you're signed in, and hovering a board link (sidebar favourites, the Tasks picker) or a task card prefetches its data. Pages read through `site/ui/resource.ts`, which keeps each page's last data, so a revisit renders at once and refreshes in the background; the skeletons in `site/ui/skeletons.tsx` only show when a page has nothing to show yet. Firestore itself uses its persistent local cache (IndexedDB, shared across tabs), falling back to memory where that isn't available.

### Data model

References between documents are plain path strings.

- `Users/{uid}`: `userName`, `email`, `Fav` (favourite project IDs). Written at sign-up.
- `Projects/{id}`: `projectName`, `description`, `workflow` (ordered state names; the first is where new tasks start), `creator` (`"/Users/{uid}"`), `collabs` (members who joined with the code), `createdAt`. The project ID is the join code.
- `Tasks/{id}`: `taskName`, `description`, `dueDate` (`YYYY-MM-DD`), `details`, `steps`, `creator`, `project` (`"Projects/{id}"`), `state` (one of the project's workflow states), `createdAt`, `EditedBy` (email of whoever moved it last).

### Routes

| Visitors | |
| --- | --- |
| `/` | Landing home |
| `/features`, `/about` | Landing pages |
| `/login`, `/register` | Log in, sign up |

| Signed in | |
| --- | --- |
| `/` | Dashboard home |
| `/xprojects` | Projects |
| `/xaddproject`, `/xeditproject/:projectId`, `/xdeleteproject/:projectId` | Create, edit, delete a project |
| `/xjoinproject` | Join with a code |
| `/tasks` | Last board used, or a board picker |
| `/xtasks/:projectId` | A project's board |
| `/xaddtask/:projectId`, `/xedittask/:taskId`, `/xdeletetask/:taskId` | Create, edit, delete a task |
| `/xtaskinside/:taskId` | Task page |
| `/notallowed` | Shown when you try to change something you didn't create |

### Project structure

```text
src/
  App.tsx                auth gate, lazy layouts, toasts
  main.tsx               entry: BrowserRouter + App
  firebase.ts            Firebase app, auth and db from VITE_* config
  types.ts               Firestore model types
  hooks/useAuth.ts       shared Firebase Auth state
  connection/            all Firestore and Auth access (users, projects, tasks, sign-out), request cache, prefetch
  layouts/               landing and dashboard layouts with their routes
  landing/               landing home, features, about, board preview
  auth/                  log in, sign up, log out
  site/                  dashboard pages: home, projects, board, tasks, navigation
    projects/            add, edit, delete, join, project card
    tasks/               add, edit, delete, task card, task page
    ui/                  page header, empty state, confirm card, form footer, workflow picker, skeletons, resource hook
  components/            icons, theme-aware wrappers for the React Bits backgrounds
    reactbits/           Threads and ShapeGrid (vendored)
  static/                landing header and footer
  style/                 YBZ tokens and Tailwind theme, global CSS, theme store and toggle
  utility/               buttons, brand mark, skeleton and spinner primitives, toasts, error helpers
public/sync.svg          app icon
firestore.rules          Firestore security rules (draft)
vercel.json              SPA rewrite for Vercel
docs/media/              README screenshots and demo
```

<br />

## Tech stack

- **[React 19](https://react.dev/)** with **[TypeScript 6](https://www.typescriptlang.org/)** (strict) on **[Vite 8](https://vite.dev/)**.
- **[React Router 7](https://reactrouter.com/)** for routing.
- **[Tailwind CSS 4](https://tailwindcss.com/)** through `@tailwindcss/vite`, mapped to the YBZ design tokens so one class works in both themes.
- **[Firebase 13](https://firebase.google.com/)**: Authentication and Cloud Firestore.
- **[@hello-pangea/dnd](https://github.com/hello-pangea/dnd)** for the board's drag and drop.
- **[React-Toastify](https://fkhadra.github.io/react-toastify/)** for toasts.
- **[React Bits](https://reactbits.dev/)** Threads (WebGL2) and ShapeGrid (canvas 2D), vendored with no extra dependency.
- **[ESLint 10](https://eslint.org/)** with typescript-eslint, React Hooks and `@eslint-react`.
- **[Vercel](https://vercel.com/)** for hosting.
- **YBZ Design System** for the look: Apple-HIG-derived, black and white, SF Pro.

<br />

## Deploying

### Vercel

1. Import the repository in Vercel. It detects Vite: the build command is `npm run build` and the output folder is `dist`. Use Node 20.19 or later.
2. Add every `VITE_*` variable from your `.env` under **Settings → Environment Variables**.
3. Deploy. `vercel.json` rewrites every path to `index.html`, so deep links and refreshes work.
4. In Firebase, add your Vercel domain under **Authentication → Settings → Authorized domains**.

Any other static host works too, as long as unknown paths fall back to `index.html`.

### Firestore rules

The rules in [`firestore.rules`](firestore.rules) aren't deployed automatically. Publish them with the Firebase CLI (or paste them into **Firestore → Rules** in the console):

```bash
npm install -g firebase-tools
firebase login
firebase init firestore      # once: pick your project and keep firestore.rules
firebase deploy --only firestore:rules
```

The rules let people read only their own user document, see only projects they created or joined, and see and change only the tasks of those projects. Only a project's creator can edit or delete it; anyone signed in who has the code can add themselves to a project, and members can leave. Any member can move a task between states; only its creator can edit its content.

> [!IMPORTANT]
> The rules are a **draft that hasn't been tested yet**. Before deploying them to a project with real data, run them in the [Firestore emulator](https://firebase.google.com/docs/emulator-suite) and check every flow: both project lists, joining and leaving, the board query, dragging a card, and deleting a project with its tasks. The board's task query relies on a membership lookup on the parent project, which is easy to break.

<br />

## Roadmap

- **Rules tests** in the Firestore emulator, then deploy the rules.
- **Tests** for the data layer and an end-to-end test of create, join and drag.
- **Members:** see who's on a project and remove people.
- **Live boards** that update when a teammate moves a card, without a reload.
- **Tick off steps** on a task, with progress on the card.
- **React Router 8** migration.

<br />

## Credits

- **[React Bits](https://reactbits.dev/)** by David Haz (MIT): [Threads](https://reactbits.dev/backgrounds/threads) on the landing hero and [Shape Grid](https://reactbits.dev/backgrounds/shape-grid) on the dashboard home, vendored in `src/components/reactbits/` and kept monochrome.
- Icons are outline paths in the style of [Lucide](https://lucide.dev/) (ISC).
- **YBZ Design System** for tokens, type and components.

<br />

## License

No open-source license has been chosen. **All rights reserved.** © Yassine Ben Zriouil. You're welcome to read the code; please ask before reusing it.

<br />

## Author

Made by **Yassine Ben Zriouil**: [ybz.vercel.app](https://ybz.vercel.app) · [GitHub @YassineBenZriouil](https://github.com/YassineBenZriouil)

---

<div align="center"><sub>Made with care by <a href="https://ybz.vercel.app">YBZ</a>.</sub></div>
