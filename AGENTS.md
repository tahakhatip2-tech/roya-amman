## Application architecture
- Keep public sample-company surfaces separate from authenticated company management; RLS exposes only the explicitly marked sample workspace anonymously.
- Use protected server functions with the generated bearer middleware for company writes; company membership is stored in user_roles and never inferred from profile metadata.
- Keep operations data queries and domain validation in src/features/operations, reusable presentation in src/components/platform, and map imports lazy behind ClientOnly to protect SSR.
- Store camera attendance photos in private user-scoped storage and immutable attendance events; validate geographic boundaries and duplicates again in PostgreSQL.
- GPS writes use transaction-scoped database functions that derive employee ownership from the authenticated account and reject tracking outside a checked-in period; latest positions and immutable history remain separate for bounded realtime reads.
