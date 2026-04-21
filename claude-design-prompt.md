# Prompt: Design Mockup — Amany Task

Copy everything below (from `---BEGIN PROMPT---` to `---END PROMPT---`) and paste it
into a new chat at claude.ai. Claude will return a single HTML artifact containing
visual mockups for all 8 screens.

---BEGIN PROMPT---

# Role

You are a senior product designer. Produce a **single self-contained HTML artifact**
(Tailwind CSS via Play CDN) that shows design mockups for every main screen of an
app called **Amany Task**. The output is a visual design reference only — no
build tooling, no framework syntax, no backend calls.

# Product

**Amany Task** is a personal task manager for a solo developer who juggles work
across multiple client projects. Each task carries rich metadata (project →
module → submodule, requester, type, deploy stage, due date). Two features
differentiate it from a generic todo app:

1. **Auto-translation EN ↔ ID.** Tasks are written in English but mirrored in
   Indonesian so the developer can paste updates into internal chat.
2. **Daily standup generator.** The app rolls up "what I did / what I'm doing"
   into a Markdown message the developer copies into Slack/WhatsApp every morning.

Audience: one user (the developer). The design should feel **calm, dense,
keyboard-friendly**, closer to Linear or Height than to Trello.

# Tech constraints

- **Single HTML file.** Include Tailwind via `<script src="https://cdn.tailwindcss.com"></script>`.
- **All copy in English.**
- **Responsive.** Must render well at 375 px and 1280 px.
- **Light + dark mode.** Use Tailwind's `class` strategy (`darkMode: 'class'`
  in the inline Tailwind config). Add a floating toggle in the top-right corner
  that flips `document.documentElement.classList` — include a tiny inline
  `<script>` for that.
- **Icons.** Use inline Lucide SVG paths (https://lucide.dev). Keep them at 16 px
  unless otherwise sensible.
- **No lorem ipsum.** Use realistic sample data drawn from the domain below.
- **No external images.** Avatars can be initials in colored circles.

# Design system

Match the existing shadcn/ui tokens from the codebase.

```js
// Inline in <script>tailwind.config = {...}</script>
darkMode: 'class',
theme: {
  extend: {
    colors: {
      background: 'oklch(1 0 0)',
      foreground: 'oklch(0.145 0 0)',
      card:       'oklch(1 0 0)',
      border:     'oklch(0.922 0 0)',
      muted:      'oklch(0.97 0 0)',
      'muted-foreground': 'oklch(0.556 0 0)',
      primary:    'oklch(0.205 0 0)',
      'primary-foreground': 'oklch(0.985 0 0)',
      accent:     'oklch(0.97 0 0)',
    },
    borderRadius: { DEFAULT: '0.625rem' }
  }
}
```

In dark mode, invert the neutrals (background ≈ `oklch(0.145 0 0)`, card same,
border ≈ `oklch(0.269 0 0)`, muted-foreground ≈ `oklch(0.708 0 0)`).

**Project colors** (always use these exact hex values for the dot/badge):

| Project  | Hex       |
|----------|-----------|
| GBE      | `#1D9E75` |
| SBE      | `#378ADD` |
| WAB      | `#D85A30` |
| Chat App | `#7F77DD` |

**Status colors** (pill background / text pairs):

| Status        | Light                                | Dark                                 |
|---------------|--------------------------------------|--------------------------------------|
| `to_do`       | `bg-blue-100 text-blue-700`          | `bg-blue-950/50 text-blue-300`       |
| `in_progress` | `bg-amber-100 text-amber-700`        | `bg-amber-950/50 text-amber-300`     |
| `done`        | `bg-emerald-100 text-emerald-700`    | `bg-emerald-950/50 text-emerald-300` |
| `archived`    | `bg-zinc-100 text-zinc-700`          | `bg-zinc-800 text-zinc-300`          |

**Type colors** (subtle — use `bg-*-50 text-*-700` in light, `bg-*-950/40` in dark):
feature=violet, bug=rose, improvement=sky, refactor=slate, case=orange,
meeting_discuss=teal.

**Deploy stage badges**: small rounded rectangles with a leading icon
(development=lucide `code`, staging=`flask-conical`, production=`rocket`,
hotfix=`flame`, custom_branch=`git-branch`).

# Domain reference (sample data)

Projects: **GBE**, **SBE**, **WAB**, **Chat App**.
Modules (GBE): Hotel, General, Affiliate.
Modules (SBE): Hotel, General. Submodules (SBE › Hotel): Booking Engine, Auth,
Online Checkin, Activity.
Modules (Chat App): Conversation Room, Settings, General.

Requesters (use real names): Ragil, Bli Surya, Bli Wirya, Wulan, Opit, Turbo,
Dewa, Artini, Bli Rus, Santen, Bayu, Nick, Ayu.

Task statuses: **To Do**, **In Progress**, **Done**, **Archived**.
Task types: feature, bug, improvement, refactor, case, meeting_discuss.
Task levels: standalone, parent_issue, child_subtask.
Deploy stages: development, staging, production, hotfix, custom_branch.

Sample realistic task titles to scatter across the mockups:
- "Fix double booking when two guests checkout at the same second"
- "Add property filter to hotel search on GBE"
- "Refactor booking-engine payment callback to use idempotency key"
- "Investigate flaky Supabase auth session refresh in Chat App"
- "Discuss Q2 roadmap with Bli Surya"
- "Hotfix: Puri Gangga rate plan showing 0 IDR on production"

# Deliverable format

Produce **one HTML page** with:

1. A fixed **left sidebar** (desktop) or top drawer (mobile) that lists the 8
   mockup sections and scroll-jumps to each (`href="#dashboard"`, etc.). Include
   the dark-mode toggle and a subtle "design preview — not interactive"
   banner at the bottom of the sidebar.
2. A main column rendering each section stacked vertically, separated by a
   visible label strip (`<header class="text-xs uppercase tracking-wider ...">
   01 / Dashboard</header>`).
3. Every section must render its real chrome (app header, nav, etc.) as if it
   were that screen — do not share one frame across sections.

# The 8 screens

For each screen, render the full page including the app shell. The app shell is
a sticky top bar: logo + "Amany Task" wordmark · nav links (Dashboard, Tasks,
Projects, Messages) · global command-palette search ("Jump to task or project…"
with ⌘K hint) · "New Task" primary button · avatar menu.

### 01 — Dashboard (`/`)

- Four stat cards in a row: Total Tasks, To Do, In Progress, Done. Each shows a
  big number, a small delta vs. last week, and a sparkline.
- "Today" band below stats: 2–3 tasks with due_date = today, rendered as compact
  rows with checkboxes, project dot, title, requester avatar stack.
- Two-column area:
  - **Recent Tasks** (2/3 width): 6 rows with project dot, title, type badge,
    status badge, time ago.
  - **Projects** (1/3 width): 4 rows, project dot + name + task count + a thin
    progress bar representing done/total.
- Bottom widget: **Upcoming due dates** — horizontal scroll of 7 day-cards
  showing how many tasks fall on each date.

### 02 — Tasks list (`/tasks`)

- Page header: "Tasks" + count + view toggle (List / Board / Calendar — only
  List+Board need rendering; Calendar can be a disabled chip).
- Filter bar: search input, then chip-style multi-selects for Project, Status,
  Type, Requester, Deploy Stage; a date-range picker for Due Date; a "Clear"
  link when any filter is active.
- Table: columns = checkbox, Title (with project dot + level indicator for
  parent/child), Status, Type, Requester (avatar stack, max 2 + overflow),
  Deploy, Due, Created. Rows get hover highlight. Include one selected row
  showing multi-row bulk action bar at the top: "3 selected · Change status ·
  Assign · Archive".
- Pagination footer: "1–25 of 142" + prev/next.

### 03 — Kanban board (`/tasks?view=board`)

- Same filter bar as list view.
- Four columns: To Do, In Progress, Done, Archived. Column header shows count
  and a "+" icon. Cards include: project dot + name, title (2-line clamp),
  type badge, requester avatar, due date (red if overdue), and an ID tag in
  Indonesian on hover (demonstrate one card with a hover popover showing the
  ID translation).
- Demonstrate drag affordance: one card with a subtle lift shadow and a dashed
  drop-target outline in the next column.
- Top-right: "Group by" dropdown (Project / Type / Requester).

### 04 — Task detail (`/tasks/[id]`)

Two-column layout.

- **Left, main column** (~2/3):
  - Breadcrumb: Tasks › GBE › Hotel › Booking Engine.
  - H1 title in English; just beneath it, the **Indonesian translation** in
    muted text with a small "auto-translated" chip and a refresh icon.
  - Status dropdown + Type dropdown + Level indicator inline.
  - Tabs: **Details** (shown), Translations, Activity, Linked tasks.
  - Details body: notes rendered as Markdown (paragraph + a bullet list + a
    code block), then a Subtasks section listing 3 child tasks with status.
  - Comments-style activity snippet at the bottom (status changes, edits).

- **Right, metadata panel** (~1/3, sticky):
  Project (with dot), Module, Submodule, Requesters (chips), Deploy stage,
  Due date, Page section, Property name, Notion link (external icon), Created,
  Updated. Each field is a label + value row; hovering reveals an inline edit
  icon.

Also demonstrate: a parent-issue task showing a collapsible "Subtasks (3)"
tree in the main column.

### 05 — Projects (`/projects`)

- Grid of 4 project cards. Each card:
  - Colored header strip (project color), name, slug.
  - Task counts split by status (4 mini-bars).
  - List of modules with sub-counts; click to expand shows submodules.
  - "Open project" link.
- "New project" ghost card at the end of the grid.

### 06 — Daily messages (`/messages`)

- Top: big "Generate today's standup" CTA card. Shows a preview of what would
  be generated (a Markdown block quoting 3–4 tasks from the last 24h grouped
  by project), "Language: Indonesian" toggle (default ID, can switch to EN),
  and actions: Regenerate, Copy to clipboard, Save.
- Below: a vertical timeline of previously saved messages grouped by date
  (Today, Yesterday, This week, Last week). Each entry shows: date, type
  pill (standup / weekly_summary / progress_report), first 2 lines preview,
  "Copy" and "Open" buttons.

### 07 — Settings (`/settings`)

Left-side sub-nav with: Projects, Modules, Submodules, Requesters, Appearance,
Shortcuts. Render **Projects** as the active panel: a table with columns
Color (swatch), Name, Slug, Tasks, Created, Actions. "Add project" button
opens an inline row (show it expanded with color picker + name + slug preview).

Also render a compact preview of the Appearance panel at the bottom: Theme
(light/dark/system), Default language for messages (EN/ID), Density (compact/
comfortable).

### 08 — Quick Task modal (overlay on the Dashboard)

Render a dimmed dashboard behind a centered modal.

- Modal title: "New task" + keyboard hint "Esc to close".
- Required field: Title (big text input, autofocus ring shown).
- Beneath title: a small inline "ID translation preview" that shows the
  Indonesian version being generated as the user types (use a shimmer
  placeholder line to convey "generating…").
- Collapsible "More details" section expanded by default showing:
  Status · Type · Level (segmented), then cascading Project → Module →
  Submodule selects, Deploy stage select, Due date, Page section, Property
  name, Requesters (chip toggles, two selected), Notes (textarea).
- Footer: "Create another" checkbox on the left, "Cancel" + "Create task"
  on the right. Primary button shows a ⌘↵ hint.

# States to demonstrate (sprinkle across the 8 screens, don't add extra ones)

- **Empty state**: on the Messages screen, show the "Yesterday" group as
  empty with a friendly one-liner.
- **Loading**: translation preview shimmer in the Quick Task modal.
- **Error**: one banner at the top of the Tasks list that reads "Couldn't
  sync 1 task — retry" with a dismiss X.
- **Overdue**: one Kanban card with a red due-date chip.
- **Selected**: one table row and one kanban drop target.
- **Hover**: show an inline edit pencil on one metadata row in Task detail.

# Out of scope

- No real JS interactivity beyond the dark-mode toggle.
- No Vue, React, Alpine, or htmx.
- No router — sections are anchor links.
- No authentication / login screens.
- No marketing landing page.

# Acceptance checklist (the artifact must pass)

1. Renders as one HTML file with no console errors.
2. All 8 sections present, each wrapped in `<section id="…">` and reachable
   from the sidebar.
3. Dark mode toggle flips every surface correctly (no stranded white
   backgrounds).
4. At 375 px: sidebar collapses to a top drawer/hamburger; tables degrade to
   card lists where appropriate.
5. Every project appears somewhere with its correct hex color.
6. Every status uses the exact pill classes above.
7. Sample copy is realistic — drawn from the project/module/requester lists
   provided, not invented.
8. No lorem ipsum, no `TODO`, no unfilled placeholder.

Return only the HTML artifact. Do not explain the design afterwards.

---END PROMPT---
