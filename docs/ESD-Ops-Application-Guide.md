# ESD Ops — Application guide

This document describes **every main area of the app**, what it is for, and what the controls do. The current frontend uses **demo data stored in the browser** (`localStorage` via `demoStore`). **Supabase** is used for **authentication** (sign-in); business data still comes from the demo store until the backend is wired.

---

## GitHub

The latest work is on branch **`dev-fudge`** in the repository **`victorcharles26/ESD`**. Your local `.env` file with secrets is **not** committed; use `frontend/.env.example` as a template.

---

## Routes that are not behind login

| Route | Purpose |
|-------|---------|
| `/login` | Email and password sign-in via Supabase Auth. After login you are sent to `/dashboard` or the URL in `?redirect=`. |
| `/apply/:cohort` | **Public application form** for a named cohort. Submits a new **applicant** into demo data with source `public_link`. Includes a shortcut to open Recruitment in the admin app (still requires login). |

All other app routes listed below require a valid session (**ProtectedRoute**).

---

## Global chrome (every logged-in page)

### Left sidebar — main navigation

These are the **primary tabs** (each maps to a route):

| Label in UI | Route | What it does |
|-------------|-------|--------------|
| **Overview** | `/dashboard` | High-level KPIs and cohort summary for leadership. |
| **Recruitment** | `/recruitment/applicants` | Applicant pipeline: create, edit, status changes, Kanban/table, CSV import. |
| **Learners** | `/learners` | List of enrolled learners; filters; create/edit; links to learner detail. |
| **Companies** | `/crm/companies` | Client companies list; create/edit; links to company detail. |
| **Finance** | `/finance` → redirects to `/finance/invoices` | Invoices, payments, and expenses (sub-tabs). |
| **Documents** | `/documents` | Central document register: upload (demo), verify/reject, filters, grouped or flat view. |
| **Reports** | `/reports` | Operational and financial rollups with export options. |

`NavLink` highlighting uses **exact matching** for most items; **Finance** uses prefix matching so any `/finance/...` URL keeps **Finance** active.

### Top header

| Control | What it does |
|---------|----------------|
| **Tenant** + “ESD Test Tenant” | Placeholder for multi-tenant switching; in the demo it is display-only (no switcher logic yet). |
| **Search...** / **⌘K** (Windows: **Ctrl+K**) | Opens the **command palette** (see below). |
| **Reset demo data** | Clears and re-seeds demo data in `localStorage`, then reloads the page. **Destructive** for local demo data only. |
| **Sign out** | Ends the Supabase session and navigates to `/login`. |
| **User avatar (letter)** | Shows the first letter of the signed-in user’s email (tooltip shows full email). |

### Command palette (quick search)

- **Open:** header button, or **Ctrl+K** / **⌘K**.
- **Search:** type to filter **learners**, **applicants**, **companies**, and **cohorts** from demo data.
- **Results:** up to 8 matches; keyboard **↑/↓** and **Enter** to go to the linked route (learners go to detail; companies go to Company details; cohorts go to learners list with query; applicants go to Recruitment list).

---

## Overview (`/dashboard`)

**Purpose:** Director-style snapshot of the programme and money.

**Metrics (cards):**

- **Active learners** — learners whose status is `active`.
- **Active clients** — companies with `active` status.
- **Outstanding invoices** — sum of invoice totals that are not `paid` or `cancelled`.
- **Revenue (YTD)** — sum of non-cancelled invoice totals for the **current calendar year** (by issue date year).
- **Completion rate** — completed learners ÷ non-archived learners, as a percentage.
- **Expiring contracts (60 days)** — active contracts whose end date falls within the next 60 days.

**Table:** **Top cohorts by learners** — cohort name, headcount, and how many completed.

**Exports:**

- **Export CSV** — key dashboard metrics as a CSV file.
- **Export HTML** — cohort table as an HTML report download.

---

## Recruitment (`/recruitment/applicants`)

**Purpose:** Manage people who have **applied** before they become learners.

**Views:**

- **Kanban** — columns by applicant **status** (`received`, `screened`, `interview`, `selected`, `rejected`, `waitlisted`). Drag-style workflow is represented by moving items via status actions (depending on UI).
- **Table** — sortable list view of the same records.

**Filters / search:**

- Text search across name, email, phone.
- Filter by **status** and **cohort**.

**Typical actions:**

- **Add applicant** — modal form: name, contact, cohort, optional company, source, initial status, document checklist flags (CV / ID / proof of address).
- **Edit** — update applicant fields.
- **Change status** — move through the pipeline; can capture **reason** and **interview score/notes** where the UI provides modals.
- **Duplicate detection** — on create, warns if email/phone/national ID might match an existing applicant.
- **CSV import** — upload applicants in bulk with preview and duplicate handling.
- **Exports** — CSV/HTML exports of the applicant list or pipeline summary (as implemented on the page).

**Task badges** — surface missing documents or follow-ups (via `TaskBadge` / `checkMissingDocs`).

---

## Learners (`/learners`)

**Purpose:** Manage **learners** (people in programmes), distinct from applicants.

**Filters:**

- Search (name, email, phone).
- **Status** (`enrolled`, `onboarding_pending`, `active`, `completed`, `terminated`, `archived`).
- **Cohort**.

**Actions:**

- **Add learner** — creates a learner with cohort, status, attendance seed, onboarding checklist defaults, and document verification placeholders.
- **Edit** — update profile fields.
- **Delete** — remove a learner from demo data.
- **Row navigation** — open **Learner details** for that ID.

**Exports** — CSV/HTML as provided on the page.

**URL query:** `?cohort=...` (e.g. from command palette) filters the list to that cohort.

---

## Learner details (`/learners/:id`)

**Purpose:** Single-learner **360° view** with internal **tabs**:

| Tab | What it does |
|-----|----------------|
| **Profile** | Core fields, status changes with optional reason, completion/termination dates, attendance summary, onboarding checklist progress. |
| **Documents** | Per-document verification state (`missing` / `uploaded` / `verified` / `rejected`) aligned with onboarding requirements. |
| **Attendance** | Log **attendance sessions** (date, present/absent); recalculates attendance rate from sessions when present. |
| **History** | Timeline of **learner status** change events. |
| **Compliance** | Whether required documents are verified; whether certificate criteria are met (e.g. completion + attendance + docs). |

**Status workflow** — changing status may open a modal for **reason** and optional **override** flags where implemented.

---

## Companies — Company records (`/crm/companies`)

**Purpose:** **Client organisations** (employers, sponsors, etc.).

**Filters:**

- Search (name, industry).
- **Status** (e.g. prospect / active / churned — as defined in demo types).
- **Industry**.

**Actions:**

- **Add company** — name, industry, status; demo counters for cohorts/learners may be updated elsewhere.
- **Edit / delete** — maintain the company record.
- **Company name** is a **link** to **Company details**.

**Exports** — CSV/HTML as on the page.

---

## Company details (`/crm/companies/:id`)

**Purpose:** One company’s **Company workspace** with tabs:

| Tab | What it does |
|-----|----------------|
| **Overview** | Summary, linked **invoices** for that company name, revenue/outstanding totals, key facts. |
| **Contacts** | People at the organisation: add/edit/delete contacts (name, email, phone, role, decision-maker flag). |
| **Opps** | **Sales opportunities** — stages from `lead` through `won`/`lost`, amounts, probability, expected close. |
| **Contracts** | **Contracts** tied to the company — number, value, dates, status (`draft`, `active`, etc.). |

Modals on this page create and edit **contacts**, **opportunities**, and **contracts** stored in demo data.

---

## Finance (`/finance/...`)

The **Finance** sidebar item opens a section with **three sub-tabs** (secondary navigation under the “Finance” heading):

| Sub-tab | Route | What it does |
|---------|-------|--------------|
| **Invoices** | `/finance/invoices` | Issue and track **invoices** per client (company name), amounts, dates, statuses (`draft`, `sent`, `part_paid`, `paid`, `overdue`, `cancelled`). Totals for billed, outstanding, paid-this-month. Task hints for overdue items. |
| **Payments** | `/finance/payments` | Record **payments** against invoices: amount, method (e.g. EFT, cheque, cash), date, reference, proof uploaded flag, notes. Links to unpaid invoices for allocation. |
| **Expenses** | `/finance/expenses` | **Operational expenses** by category (travel, meals, office, contracts, utilities, supplies, other), amount, date, receipt flag, notes. Category totals and list filters. |

Each finance page supports **search/filters**, **create/edit/delete** modals, and **CSV/HTML export** where implemented.

---

## Documents (`/documents`)

**Purpose:** Cross-cutting **document register** for compliance (not only one learner).

**Capabilities:**

- **Upload** (demo) — register a document with **owner type** (learner, applicant, company, contract, invoice, cohort, other), **document type** (ID, CV, contract PDF, etc.), and metadata.
- **Verify / reject** — workflow states: pending (`uploaded`), `verified`, `rejected`.
- **Filters** — search, owner type, document type, status.
- **View modes** — **flat** list vs **grouped** (e.g. by owner or folder-style).
- **Owner links** — where applicable, navigate to **learner** or **company** detail.

Icons indicate owner type and status.

---

## Reports (`/reports`)

**Purpose:** Deeper **analytics and exports** than the dashboard alone.

Typical content includes:

- Learner **completion** and **attendance** aggregates.
- **Revenue YTD** and **month-by-month** revenue for the current year.
- **Cohort performance** (totals, completion rates, average attendance).
- **Client performance** (learners, revenue, outstanding per company).

**Exports** — multiple CSV/HTML export buttons for summary tables (metrics, cohorts, clients, monthly revenue, etc.).

---

## Login (`/login`)

**Purpose:** Authenticate with **Supabase** using **email and password** (`signInWithPassword`).

- Invalid credentials show an error message.
- If already signed in, you are redirected away from login to the dashboard or `redirect` query target.
- **Environment:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` must be set in `frontend/.env` (see `.env.example`).

---

## Data and architecture notes

| Topic | Detail |
|-------|--------|
| **Demo data** | Most screens read/write **`demoStore`** (serialized in `localStorage`). |
| **Auth** | **Supabase Auth** gates access to the app shell; signing in does not by itself sync HR/finance rows to Postgres until API calls are added. |
| **Schema** | `frontend/supabase/schema.sql` describes the intended **Postgres** model (tenants, RLS, etc.) for future integration. |

---

## Quick route reference

| Path | Screen |
|------|--------|
| `/` | Redirects to `/dashboard` |
| `/dashboard` | Overview |
| `/recruitment/applicants` | Recruitment |
| `/learners` | Learners |
| `/learners/:id` | Learner details |
| `/crm/companies` | Companies |
| `/crm/companies/:id` | Company details |
| `/finance`, `/finance/invoices`, `/finance/payments`, `/finance/expenses` | Finance |
| `/documents` | Documents |
| `/reports` | Reports |
| `/login` | Login |
| `/apply/:cohort` | Public apply form |

---

*Generated from the ESD Ops frontend structure. Behaviour may evolve as Supabase-backed APIs replace the demo store.*
