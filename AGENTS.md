# Gamma613 — AI Assistant Context

Gamma613 is a personal music streaming web app built for a hobbyist DJ to share original tracks and mixes. Listeners can stream audio, download tracks, mark favourites, leave comments (including timestamped notes), and use a dedicated `/playlist` page to reorder and control playback queues.

Built with **Next.js 16 (App Router)**, **React 19**, and **TypeScript (strict mode)**, deployed on **Vercel** with **Cloudflare R2** (media), **Cloudflare D1 + Drizzle ORM** (database), **BetterAuth** (auth), **Resend** (email), and **Content Collections** (`@content-collections/core`)

## Architecture & Directory Structure

- `src/app/`: Lean App Router pages (prefer Server Components), layouts, and route handlers (`src/app/api/`). Keep API routes thin; put shared route helpers in `src/utils/api/` and feature helpers in `src/modules/<feature>/`.
- `src/modules/<feature>/`: Domain-specific features combining UI, state, and queries (e.g., `player/`, `auth/`).
- `src/components/`: Generic, reusable UI primitives (`Card`, `Headings`, `PageControls`, `Slider`, `Tooltip`, `buttons/`, `layout/`).
- `src/lib/`: App-wide plumbing, configs, and utilities (`routes.ts`, `utils.ts`, `auth.ts`, `db/`).
- `src/theme/`: Theme tokens and styling definitions.
- `tests/`: Unit tests using Node's native test runner (`node:test`).
- `content-collections.ts`: Static metadata configuration for music items.

## Media Storage & Streaming Rules

- **Cloudflare R2**: Bucket `gamma-media` (America East). Local dev media lives flat at `developer-assets/media/<slug>.<extension>` (gitignored); metadata and cover art live in `protected-assets/music/`.
- **Production Streaming (Imperative)**: Production audio must stream directly from Cloudflare R2 to the browser and **never** proxy/relay bytes through Next.js/Vercel. App stream routes may only issue short-lived signed R2 redirects, and the player must recover from expired signed URLs by retrying the stable app stream URL.
- **Storage Switching & Sync**: Local playback defaults to filesystem; `MEDIA_STORAGE=r2` switches the stream route to R2 (must support HTTP byte ranges for seeking). Use `scripts/**sync-media**.sh push|pull` (append `--execute` to transfer).
- **Security**: Never commit R2/D1 credentials or expose them to client code. Store secrets in `.env.local` and use a bucket-scoped Object Read-Only token for playback (never the write-enabled rclone token).

## Coding Conventions

1. **TypeScript**: Use strict explicit types/interfaces for props, actions, and state; avoid `any`.
2. **Naming**: `PascalCase` for component files (matching component name); `camelCase` for non-component files.
3. **Components & Styling**: Separate pure UI from business logic. Use Tailwind CSS v4 utility classes and combine conditional classes with `cn(...)` (`clsx` + `tailwind-merge`). Use Radix UI / Shadcn UI patterns and FontAwesome icons.
4. **Accessibility**: Interactive controls (play/pause, sliders, `@dnd-kit` drag handles) require proper ARIA attributes, semantic roles, and keyboard navigation.
5. **Verification & Dependencies**: Always run `npm run lint` (and `npm run tsc`) after making changes unless instructed otherwise. Do not install new third-party npm packages without asking first.
6. **Conditional JSX**: Prefer `{condition && (...)}` for optional JSX instead of `{condition ? (...) : null}`.

### TypeScript Comments & Ordering

- **Single-line comments (≤80 chars):** Use `// Comment` instead of `/* Comment */`.
- **Multi-line comments (>80 chars):** Use block comments where every text line starts with `*` (space-star-space), with `/*` (or `/**`) and `*/` on their own separate lines.
- **JSDoc & business rules:** Preserve and write JSDoc explaining the purpose and fields/params of types and functions, plus inline comments for business rules.
- **Alphabetical ordering:** Order named function parameters, destructured variables, and object/component props alphabetically—except JSX `key`, which always goes first.
