---
name: appointment-portal
description: Work on the Treasure Appointment Portal using its Next.js routes, Supabase server actions, Ant Design conventions, and reusable React components. Use for changes to appointments, clients, students, attendance, accounts, reports, letters, or settings in this repository.
---

# Appointment Portal

## Find the entry point

- Start in [frontend/app](../../frontend/app). The `(auth)` group contains login. The `(dashboard)` group contains the dashboard, appointments, clients, students, client details, accounts, letters, profile, and settings. Route groups are omitted from URLs. The dashboard layout loads the current user and passes the role and email to `DashboardShell`.
- Look in [frontend/components](../../frontend/components) for feature components and shared UI under `ui/`. Finance types, validation, formatting, and export helpers live in [lib/accounts](../../frontend/lib/accounts). Reports use feature components under `components/clientDetails/` and `components/report-pages/`.

## Follow the Supabase call from the UI

Client pages and modals import Next.js server actions from [lib/actions](../../frontend/lib/actions) for portal data. Follow the existing action and its callers before changing a query or return value. Actions commonly return named data fields and an `error` field. For example, `getAppointments` returns `appointments`, `total`, and `error`. Shared action authentication helpers can throw when the session is missing, and successful login and logout redirect.

- **Session and roles.** The login page calls `login` in `auth.ts`, which uses `signInWithPassword`. The cookie-backed [server client](../../frontend/lib/supabase/server.ts) is used by actions and server layouts. The separate [browser client](../../frontend/lib/supabase/client.ts) is available for browser-side Supabase code. Both use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. [proxy.ts](../../frontend/proxy.ts) calls `auth.getUser()`, propagates refreshed cookies, and redirects invalid sessions to `/login`. `getCurrentUser` reads `profiles` for the authenticated user. `requireAdmin()` guards Accounts and Settings layouts. Check authorization within any new privileged action callable from the browser. Verify deployed schema and row-level security separately when a change depends on them. This repository does not contain their definitions.
- **Appointments.** `AddAppointmentModal` calls `searchClientByPhone` for returning clients. The Appointments page calls `createAppointment`, which updates or inserts the client, inserts a `Pending` appointment, and starts an application form. `getAppointments` joins client data and applies filters and pagination before mapping database fields to the UI shape. Follow the page's refresh behavior after mutations.
- **Clients and students.** Both lists use `getApprovedClients`. `getClientDetails` assembles the client record, appointment, and related forms and records. Check each save action for its key before adding a section. Student intake is keyed by `client_id` and application forms are keyed by `appointment_id`.
- **Attendance, payments, and finance.** The Students page wires `StudentAttendanceModal` callbacks to attendance actions. Paid attendance also writes an income row to `transactions`. Pages that render `ClientPaymentModal` load fee configuration from `client_payments` and current payments from non-void income transactions through `getClientPaymentConfig`. The Accounts client uses `finance.ts` for transaction queries, changes, voids, and audit history. Preserve integer paise in `transactions.amount_paise` and convert at the input or display boundary as existing callers do. When changing a multi-write flow, trace how each write failure reaches the caller before adding retries.

## Reuse the existing UI patterns

- The [root layout](../../frontend/app/layout.tsx) wraps the application in `AntdRegistry` and defines Manrope and Source Serif font variables. Follow nearby feature-level `ConfigProvider` tokens for Ant Design controls and use the existing Tailwind or feature CSS for layout. Accounts and Letters wrap their content in Ant Design `App` and use `App.useApp()` for messages.
- Reuse [DataTable](../../frontend/components/ui/DataTable.tsx) for portal lists. Pass `columns` and `data` for local pagination, as Transaction History does. For server pagination, pass `total`, `currentPage`, `pageSize`, and `onPageChange` with the rows for the fetched page, as the Appointments page does. Use its loading and empty states.
- Reuse [FilterHeader](../../frontend/components/ui/FilterHeader.tsx) for controlled search, select, and date filters. Pages own filter state and fetching. Use its `children` slot for feature controls. Use [DeleteConfirmationModal](../../frontend/components/ui/DeleteConfirmationModal.tsx) for destructive confirmations with caller-owned state and callbacks.
- Reuse [DashboardShell](../../frontend/components/dashboard/DashboardShell.tsx) through the dashboard layout. For client detail forms, check [ClientDetailSections](../../frontend/components/clientDetails/ClientDetailSections.tsx) for `Field`, `FormSection`, `TextGrid`, and `RepeatSection` before introducing another form pattern.
