# Phase 0 — Backend reachability status

Date: 2026-12-13
Project ref configured in `supabase/config.toml`: `tmveqkgtrsuryrvtjllv`

## Verified checks (read-only)

| Check | Result |
|---|---|
| DNS `tmveqkgtrsuryrvtjllv.supabase.co` | does not resolve |
| DNS `supabase.co` | resolves (`76.76.21.21`) |
| DNS `c--df1e6403-...-prod.lovable.cloud` | resolves (Cloudflare) |
| REST root via configured `SUPABASE_URL` (Lovable proxy) | HTTP 530 |
| REST `news_posts` via proxy | HTTP 530 |
| REST `news_comments` via proxy | HTTP 530 |
| REST `news_likes` via proxy | HTTP 503 (transient) |
| REST `citizen_complaints` via proxy | HTTP 530 |
| `https://api.supabase.com` | reachable (404 on root, expected) |
| `https://supabase.com` | HTTP 200 |
| Supabase CLI (`npx supabase@latest`) | 3.6.0 |
| `SUPABASE_SERVICE_ROLE_KEY` in `.env` | absent |
| `.env` in git | ignored, not tracked |

## Implication

The hosted backend is currently unreachable. The configured URL is a Lovable
proxy, not a direct `*.supabase.co` host, and the direct project hostname does
not exist. Therefore the intended Phase 0 operations cannot run:

- `supabase link --project-ref tmveqkgtrsuryrvtjllv`
- `supabase db dump`
- `supabase gen types`
- live verification of RLS policies, triggers, grants, and the `complaints-media` bucket

The missing objects (`news_posts`, `news_comments`, `news_likes`,
`citizen_complaints`, `increment_news_share`, `complaints-media` policies) are
not recoverable from the live database in this state.

## Artifact produced

`supabase/migrations/0004_news_and_complaints.sql`

- Reconstructed from application code and TypeScript types.
- Includes tables, constraints, indexes, RLS, counter triggers, the
  `increment_news_share` RPC, and private storage policies.
- **Not applied to any database.** It must be reconciled with recovered live
  DDL before use against an existing project.

## Required decision

1. **Restore the backend**: resume/unpause the Supabase project (or identify the
   correct project ref/host), then provide a Personal Access Token (`sbp_...`)
   or a direct Postgres connection string with password.
2. **Reconstruct on a new project**: authorize applying
   `0004_news_and_complaints.sql` to a fresh Supabase project, then seed demo
   data from `src/features/news/domain.ts`.
3. **Defer**: continue web migration with news/complaints in sample mode only;
   the outage and data loss risk are accepted explicitly.

No production schema changes have been made.
