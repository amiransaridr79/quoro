# Quera Frontend

Next.js (App Router) · TypeScript (strict) · Tailwind CSS v4 · shadcn/ui (native RTL) · Storybook 10 · pnpm

## Getting started

```bash
pnpm install
pnpm dev               # app → http://localhost:3000
pnpm storybook         # Storybook → http://localhost:6006
```

| Script | What it does |
| --- | --- |
| `pnpm lint` | ESLint, including the atomic import rules |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm check:rtl` | Fails if a physical direction class exists in `src/` |
| `pnpm build` / `pnpm build-storybook` | Production builds |
| `pnpm verify` | Runs all of the above, in order. Run it before opening a PR. |

## Atomic structure

```
src/
  app/                 pages: fill templates with real data
  components/
    ui/                raw shadcn primitives (CLI-generated; hand-edit only for RTL fixes)
    atoms/             smallest units wrapping ui primitives: Button, Input, Label
    molecules/         combinations of atoms: FormField
    organisms/         complex sections: LoginForm
    templates/         page layouts with placeholder content: AuthLayout
    providers/         app-wide context (direction, theme)
  lib/                 utilities (cn, …)
```

Each component lives in its own folder:

```
ComponentName/
  ComponentName.tsx
  ComponentName.stories.tsx   # Default, variants, sizes, disabled/loading; tags: ['autodocs']
  index.ts                    # public API, so import from the folder
```

Storybook titles follow the layer: `Atoms/Button`, `Molecules/FormField`, `Organisms/LoginForm`, `Templates/AuthLayout`.

Use `cva` for variants and `cn` (from `@/lib/utils`) to merge classes. Type every prop.

## Import rules

Imports go one way only:

```
ui  ←  atoms  ←  molecules  ←  organisms  ←  templates  ←  app (pages)
```

- A lower layer never imports from a higher one.
- Only **atoms** may import from `components/ui`. Everything else, including pages, uses atoms, molecules, organisms or templates.

`pnpm lint` enforces these rules (`no-restricted-imports` in `eslint.config.mjs`).

## RTL rule: logical classes only

The app is RTL-first: `<html lang="fa" dir="rtl">`, shadcn's `DirectionProvider`, and `"rtl": true` in `components.json`.

| ❌ Physical | ✅ Logical |
| --- | --- |
| `ml-* mr-*` | `ms-* me-*` |
| `pl-* pr-*` | `ps-* pe-*` |
| `left-* right-*` | `start-* end-*` |
| `text-left text-right` | `text-start text-end` |
| `border-l border-r` | `border-s border-e` |
| `rounded-l rounded-r` | `rounded-s rounded-e` |

- Directional icons (arrows, chevrons) need `className="rtl:rotate-180"`.
- Values that are always LTR, such as emails, passwords and codes, get `dir="ltr"`. Mixed user text gets `dir="auto"`.
- `pnpm check:rtl` fails the build if a physical class sneaks in.
- Use the Storybook toolbar to switch RTL/LTR and light/dark.

The full guide, including components that need manual fixes, is in [docs/rtl-shadcn.md](docs/rtl-shadcn.md).
