# WuwaLab v2 frontend

React 19, Vite, TypeScript strict. A new project, not a port of `C:\WuwaLab\wuwalab-com`: that repo shows what
each screen has to do, and pages are rewritten here one at a time. The plan is in
`C:\WuwaLab\wuwalab-backend\docs\design\v2-engine\project-plan.md`.

## Before every commit

`npm run check` must pass: Prettier, `tsc -b`, oxlint, the CSS size check and the import boundaries. The git
pre-commit hook runs it (`git config core.hooksPath .githooks` on a fresh clone).

`npm run format` applies the code style.

TypeScript is pinned to 6.0: dependency-cruiser cannot read 7.0 yet.

## Rules

**Size.** File 300 lines (CSS too), function 50, 5 parameters, nesting depth 3. Over the limit means split
before commit. Never raise a limit or add a disable comment.

**Comments.** None by default. Allowed: one line pointing at the source of a rule, and a warning the code
cannot express. Never: restating the code, commented-out code, history, a TODO without an owner.

**Docblocks are comments.** A class docblock is at most 3 lines: what the thing is, and the one rule a reader
could not guess, with its source. A method docblock is one line unless a parameter needs explaining (types the
checker needs stay). A detail longer than a line goes on the line that does it, or into the docs file for the
rule, with the code naming that file. Never: who asked for it, what the caller does with it, units or cases the
types already say.

**Folders.** `.dependency-cruiser.cjs` enforces the arrows.

| Folder                   | Holds                                | May import                                         |
| ------------------------ | ------------------------------------ | -------------------------------------------------- |
| `src/app`                | the shell: layout, routes, providers | everything                                         |
| `src/features/<feature>` | one screen or one piece of one       | `src/ui`, `src/lib`, itself. Never another feature |
| `src/ui`                 | shared components                    | `src/lib`                                          |
| `src/lib`                | pure helpers, no React               | nothing in `src`                                   |
| `src/styles`             | theme variables and base rules       |                                                    |

A feature folder has fixed slots: `<Feature>Page.tsx` (layout only), `use<Feature>.ts` (data and state), one
file per table, row, dialog or panel, `<feature>Format.ts` for pure helpers. One component per file. What two
features share moves to `src/ui` or `src/lib`.

**Also.**

- No `any`, no non-null `!`. Narrow the type.
- Fail loudly: missing data throws or shows an error, never a silent default.
- No dead code and nothing kept "in case".
- Settings belong to the account, never `localStorage`.
- The look: sharp corners only (no `border-radius` except true circles), hairlines instead of boxes, dense
  ledger tables, colours from `src/styles/theme.css`. US spelling in visible text.
- **Astryx for every control.** Selects, text and number fields, buttons, checkboxes, switches, tabs, tables,
  dialogs, toasts, badges and cards are Astryx components, taken from `src/ui` (the only door to Astryx).
  Never a native `<select>`, `<input>` or `<button>` styled by hand, never `window.confirm` or `alert`.
  If `src/ui` lacks one, port v1's wrapper from `C:/WuwaLab/wuwalab-com/src/ui` or export the Astryx
  component there first, following `wuwalab-com/docs/astryx-conversion.md`.
- **No native tooltips.** Every hover hint is `Tooltip` from `src/ui` (or a control's own `tooltip` prop, like
  `Chip`'s); never a `title` attribute on a DOM element. `npm run check:tooltips` and the edit hook refuse one. A
  component's `title` prop that is not a hint (`PageHeader`, `CharTooltip`) is fine.
- **Game terms.** Elements, weapon types, damage types and subtypes, scaling and skill genres are enums in
  the backend (`src/Engine/Term`). Show one with `TermBadge` or `useTerm` from `src/ui`, which give the name
  and the color; never print the bare number or hard-code a color for one. The one native control allowed
  is `ColorField`'s swatch picker, as in v1: Astryx has no color picker.
- **v1 is the look.** `src/ui/astryx/*.css` is v1's customized Astryx styling, ported whole (comments
  stripped, split to fit the size limit); change the look in v1's terms, not ad hoc. A page is built like
  its v1 counterpart: `AdminPage` (v1's `container` + `VStack gap={5} paddingBlock={6}`), `AdminBack`,
  `PageHeader`, then the content. Look at the v1 page before laying out a new one.

## Working with Anton

- Show the approach and wait for approval before building a feature.
- No `Co-Authored-By` trailer on commits.
