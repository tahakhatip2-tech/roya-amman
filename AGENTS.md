## Application architecture
- Keep public sample-company surfaces separate from authenticated company management; RLS exposes only the explicitly marked sample workspace anonymously.
- Use protected server functions with the generated bearer middleware for company writes; company membership is stored in user_roles and never inferred from profile metadata.
- Keep operations data queries and domain validation in src/features/operations, reusable presentation in src/components/platform, and map imports lazy behind ClientOnly to protect SSR.
- Store camera attendance photos in private user-scoped storage and immutable attendance events; validate geographic boundaries and duplicates again in PostgreSQL.
- GPS writes use transaction-scoped database functions that derive employee ownership from the authenticated account and reject tracking outside a checked-in period; latest positions and immutable history remain separate for bounded realtime reads.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
