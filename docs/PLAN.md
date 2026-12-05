# SYNC — Plan to make it a tool companies pay for

_Written 2026-12-05, after the TypeScript + YBZ reboot._

## Where SYNC is today

SYNC is a clean single-user-feeling Kanban: projects with a custom workflow, tasks with a due date and a list of steps, drag-and-drop between states, favourites, and joining a project by pasting its ID. Everything runs in the browser against Firestore. There is no server code, no tests, no notifications, no roles, no billing.

That is a good personal tool. A company needs five things it doesn't have:

1. **An organisation around the projects.** Workspaces, members, roles, invitations, offboarding.
2. **Depth in the work itself.** Assignees, priorities, comments, files, history, more views than a board.
3. **The team staying informed without asking.** Real-time updates, notifications, email, Slack.
4. **Managers seeing the state of things.** Reports, workload, sprints, exports.
5. **Trust.** Security, SSO, audit logs, backups, legal pages, uptime, a way to pay.

The phases below build those in order. Each one ships something usable on its own.

## Stack decision

**Stay on Firebase, but stop being client-only.** Firestore's real-time listeners are the best possible base for a live board, and Firebase Auth upgrades to Identity Platform for SAML/OIDC SSO without a migration. Add:

- **Cloud Functions** for anything that must not be trusted to the browser: invitations, role changes, notifications, billing webhooks, audit log writes, counters.
- **Firebase Storage** for attachments.
- **Typesense or Algolia** (Firebase extension) for search; Firestore can't do full-text.
- **BigQuery export** (Firebase extension) for reporting at scale.
- **Stripe** for billing.

Revisit Postgres only if reporting in Phase 5 outgrows BigQuery. Not before.

---

## Phase 0 — Foundations (do first, unlocks everything)

The current data model and missing safety nets will make every later feature harder. Fix them before adding anything.

**Data model**
- Move tasks under their project: `workspaces/{ws}/projects/{p}/tasks/{t}`. This makes security rules simple and provable (today's rules rely on a fragile `get()` per task).
- Replace path strings (`"/Users/{uid}"`, with inconsistent leading slashes) with plain IDs.
- Add a `memberIds` array and a `roles` map on each project and workspace, so rules check one document.
- Give every task a human key: `WEB-42`. Per-project counter in a Function.
- Write a one-off migration script for existing data.

**Quality**
- Vitest for `connection/*` and utilities.
- Firestore rules tests in the emulator: every query, join, leave, drag, delete cascade.
- Playwright end-to-end: sign up → create project → add task → drag → invite → log out.
- GitHub Actions CI: typecheck, lint, unit, rules, e2e, build on every push to `main`.
- Clear the 7 lint warnings; enable the react-hooks v7 compiler rules.
- React Router v8 migration.

**Operations**
- Separate Firebase projects for `dev`, `staging`, `prod`. Vercel preview deploys on staging.
- Sentry for errors (front end and Functions).
- Firebase App Check to block abuse of the public config.
- Scheduled daily Firestore exports (backups) with a tested restore.

**Data layer in the app**
- Switch reads to `onSnapshot` listeners behind a small cache layer (TanStack Query or a custom store), so the board, lists and counts update live and optimistically.

**Done when:** CI is green and required, rules are tested and deployed, the board updates live in two browsers, and the old data is migrated.

---

## Phase 1 — Real task management

Make the work itself rich enough for a team to run on SYNC every day.

**Tasks**
- Assignee(s), priority (Urgent / High / Medium / Low / None), labels, estimate (points or hours), start and due dates.
- Steps become real checkable subtasks, with progress on the card.
- Description in a rich-text editor (TipTap) with checklists, code, links, images.
- Attachments via Firebase Storage (drag in, paste screenshots, previews).
- Comments with @mentions and reactions.
- Activity history on every task: who changed what, when.
- Dependencies: _blocked by_ / _blocks_, shown on the card.
- Recurring tasks and task templates.
- Archive instead of delete; trash with 30-day restore.

**Views** (all on the same data, all filterable)
- Board (today), with swimlanes by assignee or priority and optional WIP limits per column.
- List / table view with inline editing, sorting, grouping, bulk actions.
- Calendar view.
- Timeline / Gantt with dependencies.
- "My tasks": everything assigned to me across projects, grouped by due date.

**Finding things**
- Filters (assignee, label, priority, due, state) and saved views per user and shared per project.
- Full-text search across tasks, comments and projects.
- Command palette (⌘K) and keyboard shortcuts for everything (create, assign, move, search).

**Projects**
- Project templates (Software sprint, Marketing campaign, Hiring pipeline, Client onboarding).
- Project status (On track / At risk / Off track), owner, target date, short update posts.
- Leave project, remove member, transfer ownership.

**Done when:** a 10-person team can plan and run a two-week cycle without another tool.

---

## Phase 2 — Workspaces, members and permissions

Today anyone who learns a project ID can join it. Companies need control.

- **Workspaces (organisations).** Every project belongs to one. A user can be in several and switch between them.
- **Invitations by email** with expiring links, handled by a Function. Remove "project ID as join code"; keep optional shareable invite links that admins can disable or regenerate.
- **Roles:** Owner, Admin, Member, Guest (only projects they're added to), Viewer (read-only). Project-level overrides.
- **Teams** inside a workspace (Design, Engineering…), with team-owned projects.
- **Member management page:** invite, change role, deactivate, see last active. Offboarding reassigns their open tasks.
- **Workspace settings:** name, logo, allowed email domains (auto-join for `@company.com`), default role.
- Enforced in Firestore rules _and_ in Functions; tested in the emulator.

**Done when:** an admin can onboard and offboard a 50-person company without touching individual projects.

---

## Phase 3 — Staying informed

- **In-app notification centre:** assigned to you, mentioned, comment on your task, due soon, overdue, status changed. Read/unread, per-type settings.
- **Email notifications and a daily digest** (Resend or SendGrid via Functions), with one-click unsubscribe per type.
- **Presence:** who's viewing the board, avatars on the task being edited.
- **Slack and Microsoft Teams:** post updates to a channel per project, create tasks from a message, link previews (unfurls).
- **Calendar sync:** due dates to Google Calendar / Outlook (ICS feed first, OAuth later).
- **Browser push and a PWA** so SYNC installs on phones and desktops.

**Done when:** nobody has to open SYNC to find out something changed that concerns them.

---

## Phase 4 — Planning and reporting

- **Cycles / sprints:** plan a sprint, carry over unfinished work, sprint review.
- **Goals / milestones** that projects and tasks roll up to.
- **Dashboards per project and per workspace:** open vs done, overdue, by assignee, by label.
- **Charts:** burndown and burnup, velocity, cumulative flow, cycle and lead time.
- **Workload view:** tasks and estimates per person per week, highlighting overload.
- **Time tracking** (optional per workspace): timer on a task, manual entries, timesheet export.
- **Exports:** CSV and PDF of any view; scheduled weekly report emails to managers.
- Charts follow the YBZ black-and-white system (greys and patterns, not colours).

**Done when:** a manager can answer "are we on track, and who is overloaded?" in one screen.

---

## Phase 5 — Enterprise trust and security

This is what procurement teams ask for before signing.

- **SSO:** SAML and OIDC through Identity Platform (Okta, Azure AD / Entra, Google Workspace). Enforce SSO per workspace.
- **SCIM** user provisioning and deprovisioning.
- **Two-factor authentication** (TOTP); admins can require it.
- **Audit log:** every sign-in, role change, invite, export, deletion, settings change; searchable and exportable; written only by Functions.
- **Session management:** see and revoke active sessions; idle timeout setting.
- **Data controls:** full workspace export (JSON + attachments), account and workspace deletion, retention policies.
- **GDPR:** DPA, sub-processor list, data export and erasure on request. Choose an EU Firestore region (or offer region choice for Enterprise).
- **Security posture:** dependency scanning (Dependabot), secret scanning, rate limits in Functions, CSP headers on Vercel, penetration test before Enterprise launch, a public security page, and groundwork for SOC 2.
- **Reliability:** status page, uptime monitoring, documented backup and restore, incident process.

**Done when:** SYNC passes a typical mid-size company's security questionnaire.

---

## Phase 6 — Making it a business

- **Plans:**
  - _Free_: 1 workspace, up to 5 members, 3 projects.
  - _Pro_: per seat, unlimited projects, all views, integrations.
  - _Business_: per seat, roles and guests, reporting, audit log, priority support.
  - _Enterprise_: SSO, SCIM, data region, SLA, invoice billing.
- **Stripe billing:** checkout, seat-based subscriptions, trials, proration, invoices, customer portal; limits enforced by Functions from Stripe webhooks.
- **Onboarding:** first-run flow (create workspace → pick a template → invite team), a sample project, empty states that teach.
- **Marketing site:** pricing page, use-case pages (engineering, agencies, marketing), comparison pages, customer logos and quotes once real, changelog, blog.
- **Help centre and docs**, in-app help and a contact/support channel.
- **Product analytics** (PostHog): activation, retention, feature use; feeds the roadmap.
- **Legal:** Terms, Privacy Policy, Cookie notice, DPA, acceptable use.
- **Own domain and transactional email** from that domain.

**Done when:** a company can find SYNC, start a trial, invite their team and pay without talking to anyone.

---

## Phase 7 — Platform and integrations

- **Public REST API** with personal and workspace API keys, rate limits, docs.
- **Webhooks** for task and project events.
- **GitHub / GitLab:** link commits and PRs to `WEB-42`, move tasks when a PR merges.
- **Importers:** Trello, Jira, Asana, CSV.
- **Zapier / Make** integration.
- **Internationalisation:** extract strings, ship French and Arabic first (with right-to-left layout), then Spanish and German.
- **Accessibility:** WCAG 2.2 AA audit, full keyboard drag-and-drop (already partly there), screen-reader labels throughout.
- **Offline support** for the PWA: read cached data and queue edits.

---

## Phase 8 — AI assist (differentiator, optional)

Built on the Claude API (latest models), behind a workspace setting, never training on customer data:

- Break a goal or a pasted brief into tasks with steps and estimates.
- Summarise a long task thread or a whole project's week.
- Auto-generate standup and weekly status reports from activity.
- Natural-language search and filters ("overdue design tasks assigned to Sara").
- Suggest assignees and due dates from history.

---

## Order and rough size

| Phase | What it unlocks | Rough size |
|---|---|---|
| 0 Foundations | Safe to build on, live updates | 2–3 weeks |
| 1 Real task management | Daily use by a team | 4–6 weeks |
| 2 Workspaces and permissions | Company adoption | 2–3 weeks |
| 3 Staying informed | Retention | 2–3 weeks |
| 4 Planning and reporting | Manager buy-in | 3–4 weeks |
| 5 Enterprise trust | Larger customers | 4–6 weeks + audit |
| 6 Business | Revenue | 3–4 weeks |
| 7 Platform | Switching from other tools | ongoing |
| 8 AI assist | Differentiation | 2–3 weeks |

Phases 0 → 2 are the minimum for a company to trust SYNC with real work. Phase 6 can start in parallel with 4 once 2 is done, so paid plans launch as soon as teams can use it.

## Rules that apply throughout

- Strict TypeScript, zero JavaScript; YBZ Design System for every new screen; React Bits only as documented exceptions.
- Every feature ships with rules tests, unit tests and an end-to-end path, behind CI.
- Every write that touches permissions, billing, counters or notifications goes through a Function.
- Everything committed on `main`; one agent per task when executing.
