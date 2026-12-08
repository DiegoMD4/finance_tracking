# AGENTS.md

This file provides guidance to opencode when working with code in this repository.

## Commands

```bash
npm run dev          # Next.js dev server
npm run build        # production build
npm run start        # production server

npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run format       # prettier --write sobre **/*.{ts,tsx}
```

Tests use Vitest with two projects (`vitest.config.mts`):

```bash
npx vitest run --project server           # unit + integration (Node)
npx vitest run --project ui --maxWorkers=2 # React components (jsdom)
npm run test:e2e                          # Playwright (tests/e2e)
```

- The `server` project includes `tests/unit/**`, `tests/integration/**` and
  `server/**/*.test.ts`. It runs against a **real MySQL database** and truncates
  tables between tests, so it requires `DATABASE_URL` to contain `test`
  (`tests/setup/db.ts` throws otherwise). `.env.test.local` points to the local
  `test_finance_db`; integration tests must not run in parallel.
- The `ui` project is jsdom and needs no database. Use `--maxWorkers=2`: full
  parallelism can trip the 1s `waitFor` timeout in some pre-existing tests.
- `npm run lint` may exit 1 because of a pre-existing error under the
  git-ignored `.agents/skills/**` directory. Lint changed files individually.
- Playwright loads `.env.test.local` and expects the app at
  `http://localhost:3000`.

Database schema changes are applied with versioned migrations:

```bash
npm run db:generate  # Generate migration files from schema changes
npm run db:migrate   # Apply migrations + seed
npm run db:push      # Direct schema sync (alternative, no versioned files)
```

`DATABASE_URL` (MySQL connection string) must be set for the app, seeds, or
drizzle-kit to connect. Development currently points to Railway. Auth needs
`JWT_SECRET`; the AI category suggestions need `GEMINI_API_KEY` and
`GEMINI_MODEL`. Exchange rates are fetched from `open.er-api.com` at runtime.

## Architecture

Next.js 16 App Router app, fullstack, no separate backend. There are two route
groups and two server trees.

### Routes

- `app/(auth)/` — `/` (login) and `/signup`. `app/(auth)/layout.tsx` redirects
  authenticated users to `/dashboard`.
- `app/(app)/` — authenticated shell (sidebar, trigger, breadcrumb).
  `app/(app)/layout.tsx` redirects unauthenticated users to `/` (or to
  `/api/session/clear` when the session points to a missing user) and redirects
  to `/unavailable` when the database is down.
- Features inside `(app)`: `dashboard/`, `bank-accounts/`, `categories/`,
  `transactions/`, `settings/`.
- `app/unavailable/page.tsx`, `app/error.tsx`, `app/loading.tsx` — shared
  fallbacks; `app/api/session/clear/route.ts` clears a stale session cookie.

Each feature keeps its routes and UI together:

- `page.tsx`, nested route folders (`new-account/`, `[name]/`,
  `new-transaction/`, `transaction-detail/`, `imports/`).
- `_components/` — feature-scoped client components (forms, tables, cards,
  action menus, dialogs). Not routable because of the `_` prefix.
- `schema/index.ts` — Zod schema used to validate that feature's form
  submissions.

Server-only code lives outside `app/`:

- `server/<feature>/actions.ts` — `"use server"` Server Actions.
- `server/<feature>/queries.ts` — read-only Drizzle queries.
- `server/dashboard/queries.ts` — cross-feature aggregates for the dashboard.
- `server/transactions/ai-actions.ts` — Gemini category suggestions.
- `server/session.ts` — resolves the session user (authenticated,
  unauthenticated with reason, or db-unavailable).

Shared TypeScript shapes live in `types/<feature>.types.ts` (`users`,
`bank-accounts`, `categories`, `transactions`, `dashboard`, `ai`) plus
`types/result.ts` (`Result<T>`, `ok`, `err`, `AppError`, `Paginated`).

### Server Actions

Actions follow the same shape:

1. Read `FormData` into `rawFields`.
2. Run the feature's Zod schema with `safeParse`.
3. On failure return
   `{ success: false, messageKey, message, error: {...keys}, fields }`.
   `error` entries are translation keys (for example
   `Validation.transactions.amountRequired`), built via `z.treeifyError`.
4. On success mutate with Drizzle, call `revalidatePath`, and return
   `{ success: true, messageKey, messageParams?, fields }`.

`message` is only a fallback for unexpected technical errors; clients resolve
`messageKey` with `t()` (see i18n below). Bulk/import actions additionally
return counts, `messageParams` for ICU plurals, per-row `errorKey`s and
`ImportNotice[]` for structured notices.

Queries never throw to the caller: they return `Result<T>` and map database
failures to `err("database", ...)` so pages can render an error banner or the
unavailable page.

### Forms (client pattern)

A `"use client"` component wraps `<form action={formAction}>` driven by
`useActionState`, dispatching straight to the imported server action. A
`useEffect` on the resulting state fires `sonner` toasts and redirects via
`next/navigation`'s `router`. The toast is guarded with a `useRef` so a
provider refresh that changes the translator identity does not repeat it.
Validation keys populate `FieldError` (`components/ui/field.tsx`) per field,
and `state?.fields` repopulates inputs after a failed submit.

Pages that branch behavior on mobile vs desktop (for example
`transactions/page.tsx` choosing between `TransactionsTable` and
`TransactionsCard`) detect this server-side with `next/headers` `headers()` +
`next/server` `userAgent()`, not with client media queries.

### Authentication & session

- Passwords are hashed with `bcryptjs`; sessions are stateless JWT (`jose`,
  HS256) stored in the httpOnly `session` cookie for 7 days.
- `lib/jwt.ts` — token creation/verification, `getCurrentUserId()`,
  `requireUserId()` (throws) and `getSessionUserId()` (returns `null`).
- `server/session.ts` — `getSessionUserInfo()` returns `authenticated`,
  `unauthenticated` (with `no-token` / `bad-token` / `user-not-found`) or
  `db-unavailable`.
- Every query/action derives `userId` from the session. Do not accept a
  client-supplied `userId`; the only fixed id is `DEMO_USER_ID = 1`, used by
  `loginAsDemo`.
- `loginUser` / `loginAsDemo` set the session cookie and sync the `locale`
  cookie from `users.default_language`. `logout` clears the session only.
- Rate limiting, email verification and password recovery are not implemented.

### Internationalization (i18n)

- `next-intl@4.16.2`. Locales: `en` (default) and `es` (Latin American).
  There is **no `/[locale]` URL routing**; all routes keep their usual paths.
- Active locale resolution: cookie `locale` first, then `defaultLocale` in
  `i18n/request.ts`. The cookie is httpOnly, `secure`, `sameSite=lax`,
  `path=/`, one year (`lib/locale.ts`, `i18n/config.ts`).
- `users.default_language` (`varchar(10)`, default `'en'`) is the persisted
  preference. Login, demo login and the Settings action keep the cookie in
  sync.
- `i18n/config.ts` exports `locales`, `Locale`, `defaultLocale`,
  `LOCALE_COOKIE`, `LOCALE_COOKIE_MAX_AGE`, `localeLabels`, `isLocale`.
  `i18n/request.ts` loads `messages/<locale>.json`.
  `global.d.ts` augments next-intl's `AppConfig` with `Locale` and `Messages`,
  so `t()` keys are typed.
- `app/layout.tsx` reads `getLocale()`, sets `<html lang>`, wraps the tree in
  `NextIntlClientProvider` and translates metadata.
- Catalogs: `messages/en.json` and `messages/es.json`, organized by feature
  (`Common`, `Nav`, `Dashboard`, `Transactions`, `Transactions.bulk`,
  `Transactions.imports`, `BankAccounts`, `Categories`, `Settings`, `Auth`,
  `Currencies`, `CategoryIcons`, `ServerMessages.*`, `Validation.*`, ...).
- Server-side copy uses keys under `ServerMessages.<feature>.<key>`; Zod
  messages use keys under `Validation.<field>.<key>`. Types such as
  `TransactionsMessageKey`, `BankAccountsValidationKey`, `ImportNotice` and
  `BulkTransactionRowErrorKey` keep these key sets exhaustive.
- Client components use `useTranslations()` / `useLocale()`; server components
  use `getTranslations()` / `getLocale()` from `next-intl/server`.
- Parser warnings/errors (`lib/parsers/**`) are treated as **input data** and
  stay untranslated; the UI wraps the structured parts as `ImportNotice`
  (translation key + params) or raw parser text.
- Because the locale comes from cookies, translated routes are dynamic. This is
  already true for auth, so it does not change the rendering strategy.

#### Number, currency and date formats

Use the helpers in `lib/utils.ts` instead of calling `Intl` directly:

- `toIntlLocale(locale)` maps `en → en-US`, `es → es`.
- `formatCurrency(value, currency, locale)` and
  `formatCompactCurrency(value, currency, locale)` prepend `L.`, `$` or `€`
  and localize separators/compact notation.
- `formatPercent(value, locale, { signed })` receives percentage points
  (`12.5` → `12,5 %` in Spanish) and uses `Intl` sign display.
- `formatDate(value, locale, options?)` uses `dateStyle: "medium"`. Date-only
  strings (`YYYY-MM-DD`, MySQL `date` columns) are interpreted in UTC so the
  day does not shift; `Date` instances use the local time zone.

The active `locale` must be passed explicitly (client: `useLocale()`; RSC:
`await getLocale()`). Date pickers (`components/ui/datepicker.tsx`,
`date-picker-cell.tsx`) pass the date-fns locale (`es` / `enUS`) to `Calendar`
for month/day names; the hidden input stays ISO (`yyyy-MM-dd`).

### Database (Drizzle + MySQL)

- Single schema file: `db/schema/schema.ts`. Tables: `users`, `bankAccounts`,
  `transactions`, `importBatches`, `categories`, `currencies`.
- `users` stores `defaultCurrency` (HNL/USD/EUR) and `defaultLanguage`
  (`en`/`es`). `currencies` is a reference table, not the source of the UI
  options (`CURRENCY_OPTIONS` + `Currencies.*` messages).
- `transactions` freezes the currency context at creation: `exchangeRate`,
  `amountInDefaultCurrency` and `defaultCurrencyAtTransaction`, alongside the
  original `amount` / `transactionCurrency`. Dashboard aggregates convert with
  those snapshots, so changing the default currency later does not rewrite
  history.
- Dedupe: `dedupeHash` (SHA-256 of the normalized movement) +
  `dedupeOccurrence` are unique per `accountId`. Manual/historical rows keep
  `dedupeHash NULL` and are ignored by the unique index. `importBatchId` links
  imported rows to their batch.
- `importBatches` stores one row per import event (file hash, name, size,
  source format and saved/skipped/failed counts). Undo sets `undoneAt` and
  deletes the batch rows; the batch is kept for the history.
- A shared `timestamps` helper adds `updatedAt` / `createdAt` / `deletedAt`.
  Soft-delete columns exist but filtering is not uniform — check each query
  before assuming `deletedAt` is honored.
- `db/index.ts` creates one pooled `mysql2` connection and a `drizzle()`
  instance cached on `globalThis` in non-production to survive HMR. Always
  import `db` from `@/db`; do not create new connections.
- Migrations live in `drizzle/`, config in `drizzle.config.ts` (schema path,
  output dir, `mysql` dialect). `drizzle/0009_*` added
  `users.default_language`.

### Dashboard and cross-feature logic

- `server/dashboard/queries.ts` — `getMonthlyFinancials` (last six months),
  `getNetBalance`, `getMonthlyPace` (current vs. same period of previous
  month), `getFundsDistribution`, `getExpensesByCategories`. They join active
  bank accounts, convert amounts via `lib/currency.ts` and return `Result<T>`.
- `lib/dashboard/metrics.ts` — pure calculations: `computeMonthlyNet`,
  `computeCashRunway` (365-day cap), `computeProjectedSpend`,
  `getDaysInMonth`. Kept out of the queries so they are unit-testable.
- `lib/currency.ts` — exchange rates from `open.er-api.com`, with a 12-hour
  in-memory cache shared between `getExchangeRate` and `getExchangeRates`.
- Charts: `components/IncomesExpensesChart.tsx`,
  `components/ExpensesByCategoriesChart.tsx`, `components/pie-chart.tsx`, using
  Recharts through `components/ui/chart.tsx`.

### Bulk import pipeline

Client-side (`app/(app)/transactions/_components/UploadBulkTransactionForm.tsx`):

1. Read the file, compute a SHA-256 fingerprint
   (`lib/transactions/file-fingerprint.ts`).
2. Extract and parse it (`lib/parsers/file-extractor.ts`): CSV, Excel
   (xlsx/xls) or PDF (pdfjs-dist, with a generic PDF parser and a
   bank-specific Atlántida parser).
3. Detect format/bank/currency, normalize dates and amounts
   (`lib/parsers/core/*`), and assign duplicate occurrences
   (`assignOccurrences`).
4. Optionally ask Gemini for category suggestions
   (`suggestTransactionCategories`).
5. Preview exact/possible duplicates and submit the batch.

Server-side (`server/transactions/actions.ts`):

- `createBulkTransactions` validates ownership, builds dedupe hashes, inserts
  in a transaction, records the `importBatches` row and returns counts plus
  per-row results.
- `previewTransactionDuplicates` compares against existing rows by hash and by
  account/date.
- `undoImportBatch` deletes the batch's rows and marks the batch as undone.
- `checkImportBatch` warns when the same file fingerprint was already imported
  for that account.

### Tests layout

- UI component tests are colocated: `app/**/*.test.tsx`,
  `components/**/*.test.tsx` (jsdom, next-intl provider, Spanish cases).
- Server unit tests: `tests/unit/**/*.spec.ts` (pure functions, mocks).
- Integration tests: `tests/integration/**/*.spec.ts` (real MySQL; truncate in
  `beforeEach`).
- E2E: `tests/e2e/**` with Playwright.

## Rules

1. **No leer archivos fuera de este directorio sin permiso.** Antes de navegar a inspeccionar cualquier archivo o directorio fuera de `D:\Proyectos de Programación\financial-control`, debes pedir permiso al usuario explícitamente y esperar su confirmación.

2. **Modo de planeación para tareas grandes.** Cuando se vaya a ejecutar una funcionalidad o tarea demasiado grande o compleja, empieza siempre con una fase de planeación e investigación antes de tocar código. No implementes directamente sin haber investigado y planificado primero.

3. **Uso de git para cambios grandes.** No realices commits ni crees ramas automáticamente. **No hagas commit sin mi confirmación explícita.** Solo haz commit cuando yo lo indique explícitamente. Antes de iniciar cualquier funcionalidad grande (múltiples archivos o modificaciones extensas), pregúntame si deseo continuar y cómo quiero manejar la rama y el commit.

4. **Flujo de ramas (git workflow).**
   - Cada nueva feature o tarea debe empezarse siempre en la rama `testbranch`.
   - La rama `dev` es para probar el deploy de desarrollo.
   - **No hagas merge de `testbranch` a `dev` sin preguntarme primero.** Siempre confirma conmigo si deseo promover los cambios a `dev`.
   - No hagas push a `origin` sin mi autorización explícita.

5. **Si algo no está claro, revisá el código y lo que conversamos.** Si seguís con dudas, preguntame. No inventes requisitos ni hagas cambios fuera de lo que te pedí.

6. **Revisar la documentación de la versión instalada antes de usar librerías o APIs.** Antes de implementar cualquier funcionalidad que use una librería, framework o API externa, verifica la documentación correspondiente a la versión exactamente instalada en el proyecto (revisa `package.json` y `package-lock.json`). No asumas que existe una función, método o propiedad basada en versiones más nuevas o más antiguas. Usa solo lo que está soportado por la versión instalada para evitar errores de compilación o runtime por funciones inexistentes.

7. **Trabajo por fases en tareas grandes.** Antes de tocar código, armá un todo list con fases o bloques numerados (por ejemplo: esquema, backend, UI, tests, documentación) y trabajá una fase a la vez. Al cerrar cada fase, ejecutá la verificación que corresponda (tests, `tsc`, `eslint`) y mostrame un resumen de lo que cambió. La idea es que las modificaciones no lleguen en un solo bloque enorme: quiero poder revisar el código y entender cada fase antes de que sigas con la próxima.
