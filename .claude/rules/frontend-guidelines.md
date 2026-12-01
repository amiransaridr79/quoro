---
name: frontend-guidelines
description: Frontend development rules for RTL, mobile-first, SEO, atomic structure, Storybook, localization, and data handling
---

# Frontend Project Rules (Next.js App Router)

**Stack:** Next.js (App Router) · TypeScript strict · Tailwind CSS v4 · shadcn/ui (official RTL) · Storybook (`@storybook/nextjs-vite`) · pnpm

## Design & UI

- RTL-first UI: `<html lang="fa" dir="rtl">` + shadcn `DirectionProvider` (via `AppProviders`); `components.json` has `"rtl": true`
- Official shadcn RTL only. No third-party RTL forks/packages (e.g. shadcnui-rtl)
- **Logical classes ONLY:** `ms/me`, `ps/pe`, `start/end`, `text-start/end`, `border-s/e`, `rounded-s/e`. Never `ml/mr/pl/pr/left/right/text-left/text-right/border-l/r/rounded-l/r` — enforced by `pnpm check:rtl`
- Directional icons (Arrow/Chevron/Caret Left/Right) → `className="rtl:rotate-180"`
- Portal content (Popover, Tooltip, Dropdown, Select, Dialog, Sheet…) → pass `dir` to the content element
- Always-LTR values (email, password, codes, URLs) → `dir="ltr"`; mixed user text → `dir="auto"`
- Font: Vazirmatn (`@fontsource-variable/vazirmatn`) as `--font-sans`
- Use design system components ONLY
- Missing component → ASK: update base or local override
- After `shadcn add`: follow the checklist in `docs/rtl-shadcn.md` (Calendar, Pagination, Sidebar need manual RTL fixes)

## Mobile-first & Mobile-friendly

- **Mobile-first CSS:** unprefixed classes target phones; add `sm:/md:/lg:` only to enhance larger screens. Never design desktop-first and patch down with `max-*:`
- Design and check at 360px width first (Storybook viewport `mobile1`), then tablet/desktop. No horizontal scroll at 320px
- **Touch targets ≥ 44×44px** for primary actions (`h-11`); enough spacing between tappable elements; no hover-only interactions
- **Inputs:** font-size ≥ 16px on mobile (`text-base`) to prevent iOS zoom; correct `type` / `inputMode` / `autoComplete` (`tel`, `numeric`, `one-time-code`, `email`)
- Accept Persian/Arabic digits in numeric inputs; normalize with `toLatinDigits()` (`@/lib/digits`) before validation/API; display numbers with `toPersianDigits()`
- **Mobile-number fields** use `useMobileInput()` (`@/hooks/use-mobile-input`): digits only, max 11, auto leading `0`, Persian display, pattern `۰۹۱۲ ۳۴۵ ۶۷۸۹`; send `digits` (`09XXXXXXXXX`) to the API
- **Auto-focus** the first field of each step (`autoFocus`), including after going back a step
- **Auto-complete:** every field gets a correct `autoComplete` (`tel`, `email`, `name`, `current-password`, …). OTP fields use `autocomplete="one-time-code"` (iOS) + `useWebOtp()` (Android Chrome; the SMS must end with `@<domain> #<code>`)
- Use `min-h-svh` / `dvh` (not `h-screen`); respect safe areas (`env(safe-area-inset-*)`)
- Viewport/theme-color via `export const viewport` in layout — never a manual `<meta>` tag
- Mobile networks are slow/flaky: show loading states, keep JS small, prefer server components

## SEO-friendly

- **Server Components by default:** pages render their content on the server; keep `"use client"` to small interactive leaves (e.g. `app/login/mobile-login-flow.tsx`)
- Every page exports `metadata` (or `generateMetadata`): unique `title` (layout template `%s | کوئرا`), `description`, `alternates.canonical`
- Site config lives in `@/lib/site` (`NEXT_PUBLIC_SITE_URL`) → `metadataBase`, Open Graph (`fa_IR`), `robots.ts`, `sitemap.ts`. New public page → add it to `publicRoutes`
- Private/user-only pages → `robots: { index: false }` and keep them out of the sitemap
- **Semantic HTML:** exactly one `<h1>` per page, landmarks (`header/main/nav/footer`), logical heading order, descriptive link text, `alt` on images
- Use `next/link` for internal links and `next/image` for images; avoid layout shift (fixed image sizes, local fonts) for good Core Web Vitals

## Atomic Design Structure

```
src/components/
  ui/         raw shadcn primitives (CLI-generated; hand-edit ONLY for RTL fixes, marked `// RTL fix:`)
  atoms/      wrap/compose ui primitives (Button, Input, Label, Badge, Icon, Avatar)
  molecules/  combinations of atoms (FormField, SearchBar)
  organisms/  complex sections (Header, Sidebar, LoginForm, DataTable)
  templates/  page layouts with placeholder content, no real data
  providers/  app-wide context (direction, theme)
src/app/      pages that fill templates with real data
```

- One folder per component: `Name/Name.tsx`, `Name/Name.stories.tsx`, `Name/index.ts`; import from the folder
- **Imports one way only:** `ui ← atoms ← molecules ← organisms ← templates ← app`. Lower never imports higher
- Only atoms import `components/ui`; feature code/pages use atoms/molecules/organisms/templates — enforced by ESLint
- `cva` for variants, `cn` from `@/lib/utils` for class merging; fully typed props

## Storybook

- Any component change → update its stories
- Every component has `.stories.tsx` with `tags: ['autodocs']`: Default, all variants, all sizes, disabled/loading where applicable
- Titles follow the layer: `Atoms/Button`, `Molecules/FormField`, `Organisms/LoginForm`, `Templates/AuthLayout`
- Verify in both RTL/LTR and light/dark (toolbar toggles); a11y addon violations are errors

## Localization

- **Date:** Jalali calendar, week starts Saturday
- **Time:** UTC in server/DB (source of truth). Never trust client time. Display in Tehran timezone.
- **Currency:** Store in Rial (IRR). Display in Toman (÷10).

## Architecture

**Principles:** Clean Code, Clean Architecture, SRP, High Cohesion, Loose Coupling, DRY (highest priority), KISS, YAGNI. Apply OCP only for real change axes.

**Client tolerant:** Env variations (browser/device/network). Graceful degradation, defensive checks. Fail gracefully, never break UI.

**API: Tolerant Reader** — Needed fields only; ignore extras; tolerate missing optional. No strict schema.

**Data & auth:**

- Backend calls live in server-only service modules (`lib/**/…-service.ts`, `import "server-only"`); demo stubs keep the real signatures so only their bodies change
- Session = httpOnly signed cookie (`lib/auth/session.ts`). `proxy.ts` does an optimistic cookie check only; protected pages call `requireSession()` (`lib/auth/dal.ts`)
- Server Actions: re-check the session and re-validate every input (shared rules in `lib/**/rules.ts`), return `ActionResult` (`{ ok } | { ok: false, message }`) — never throw for expected errors
- Organisms take callbacks (`onSubmit` → `Promise<ActionResult>`), never import actions; pages/flows wire actions in and handle navigation
- Money operations: `usePaymentRequest()` (single in-flight request + navigation guard) + `useIdempotencyKey()`; the server treats a repeated key as already done

**Functions/Components:**

- Fail fast + early return
- One abstraction level per function/component
- Max 3 parameters (use objects if more)
- Explicit default values
- Small, focused, mind-sized
- Short comment per function
- Clear, intention-revealing names

**Component Design:**

- Easy to remove (no ripple effects)
- Getter/setter for complex state encapsulation
- Single abstraction level

**Cohesion:**

- Functional cohesion for business logic
- Allow sequential/communicational/procedural/temporal for: component composition, state transforms, API/hooks, useEffect/lifecycle
- Avoid over-engineering

**AI Rule:** Minimize Cost of Change. If unsure about abstraction → ASK first.

## Prevent Duplicate Requests

- **Disable + loader:** Block clicks during active requests (`Button` `loading` prop; ref guard against double submit)
- **Debounce/throttle:** Limit rapid triggers
- **Navigation guard:** Warn or block refresh/nav during processing
- **Visual feedback:** Progress/success indicators
- **Idempotency key (optional):** For sensitive APIs (e.g. payments); store per op, reuse on retry
- **Retry:** Only with same idempotency key if used. Combine with server-side idempotency when required.

## Before Finishing a Task

Run `pnpm verify` (lint → typecheck → check:rtl → test:storybook → build → build-storybook). All must pass.

---

**Violation → STOP & ASK**
