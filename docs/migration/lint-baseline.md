# Lint baseline

## Current state

- `npm run lint` on the whole repository fails with ~1,630 pre-existing
  `prettier/prettier` errors in the TanStack Start source (`src/routes`,
  `src/features`, etc.).
- Cause: `.prettierrc` sets `singleQuote: false`, while the existing TanStack
  source was written with single quotes and compact formatting.
- This is **not** caused by the migration. The baseline is preserved at the
  `tanstack-baseline` tag; `tsc`, Vitest, and `vite build` all pass there.

## Policy during migration

- Every migrated or newly added file must pass scoped ESLint:
  `npx eslint app src/lib src/components/auth proxy.ts next.config.ts`
- Do not mass-format the TanStack source during migration: it would bury real
  diffs and make parity review difficult.
- Global Prettier normalization is a separate, approved commit (planned for the
  cleanup phase, together with the UI dead-code deletion).

## ESLint changes made in this phase

- Removed the rule that banned the `server-only` package.
- Added `.next` and `next-env.d.ts` to ignores.
- Added Node globals alongside browser globals.
- Disabled `react-refresh/only-export-components` for `app/**` (Next App Router
  pages legitimately export `metadata` next to a component).
