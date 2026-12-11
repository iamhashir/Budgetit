# Convex setup for Budgetit

## Current mode: local-first

SQLite (`budgetit.db`) is the source of truth. The app does not require accounts or send expense data to Convex. The existing Convex client provider, URL configuration and cloud schema remain available for later synchronization. The existing cloud ownership field is retained to avoid destructive schema changes.

- Client endpoint: `https://hidden-lark-330.convex.cloud`
- HTTP actions endpoint: `https://hidden-lark-330.convex.site`
- Override client URL with `EXPO_PUBLIC_CONVEX_URL` in `.env.local`.

The `expenses:list` and `expenses:add` functions intentionally reject every request. No anonymous access to financial records is enabled. This source change does not itself deploy cloud functions. The previous authenticated deployment, if present, remains unchanged until explicitly deployed.

## Later cloud integration

Before enabling cloud storage, implement secure account ownership, per-user authorization, and synchronization using stable local UUIDs. Preserve local records during migration; do not expose the cloud table anonymously.

To deploy the disabled functions to the existing development project, install dependencies, use `npx convex login`, link the existing project with `npx convex dev`, then run `npx convex dev --once`. Do not accidentally create a separate project or deploy to production without reviewing the environment.
