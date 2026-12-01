# RTL with shadcn/ui

We use **official** shadcn RTL support only. Do not add third-party RTL forks such as `shadcnui-rtl`.

Reference: https://ui.shadcn.com/docs/rtl and https://ui.shadcn.com/docs/rtl/next

## How it is set up

- `components.json` has `"rtl": true`. When you run `pnpm dlx shadcn@latest add <component>`, the CLI rewrites:
  - physical classes to logical ones (`left-*` → `start-*`, `ml-*` → `ms-*`, …)
  - animation classes (`slide-in-from-right` → `slide-in-from-end`)
  - supported icons, which get `rtl:rotate-180`
- `src/app/layout.tsx` sets `<html lang="fa" dir="rtl">`. `AppProviders` wraps the app in `DirectionProvider direction="rtl"`.
- Font: Vazirmatn (`@fontsource-variable/vazirmatn`), imported in `globals.css` and set as `--font-sans`. The app and Storybook share it, and it needs no network access to Google Fonts.
- To migrate an existing file: `pnpm dlx shadcn@latest migrate rtl [path]`. With no path, it migrates `components/ui`.

## Checklist after adding a component

1. Run `pnpm check:rtl`. It must report no physical classes.
2. **Directional icons** (ArrowLeft/Right, ChevronLeft/Right, CaretLeft/Right): add `className="rtl:rotate-180"` wherever the CLI did not.
3. **Portal content** (Popover, Tooltip, DropdownMenu, Select, Dialog, Sheet, HoverCard, ContextMenu): pass `dir` to the content element, for example `<PopoverContent dir="rtl">`. Portals render outside the tree, and the tw-animate-css logical slide utilities otherwise animate the wrong way.
4. **Components the CLI does not migrate**. Fix these by hand, following the "RTL support" section on each component's docs page:
   - Calendar: https://ui.shadcn.com/docs/components/calendar#rtl-support. Also needs a Jalali calendar with Saturday as the first day of the week.
   - Pagination: https://ui.shadcn.com/docs/components/pagination#rtl-support
   - Sidebar: https://ui.shadcn.com/docs/components/sidebar#rtl-support
5. Check the component in Storybook in both RTL and LTR, and in both light and dark.
6. If you edited `components/ui/*`, leave a short `// RTL fix:` comment. RTL fixes are the only hand edits allowed in `ui/`.

## Fixes applied so far

- `components/ui/direction.tsx`: the generated types made `dir` required even though `direction` is the documented prop. `dir` is now optional and falls back to `"rtl"`.
- `atoms/Dialog`: `DialogContent` passes the app direction (`useDirection()`) as `dir` to the portal content and replaces the English close button with a 44px button labelled «بستن». `ui/dialog.tsx` is unchanged.
- `atoms/Slider`: the shadcn slider doesn't forward props to its thumb, so the atom names it through the required `thumbLabel` prop (a11y: `aria-input-field-name`). `ui/slider.tsx` is unchanged.
