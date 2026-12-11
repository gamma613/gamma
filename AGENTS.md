# Gamma613 — AI Assistant Context

Gamma613 is a personal music streaming web app built for a hobbyist DJ to share original tracks and mixes. Listeners can stream audio, download tracks, mark favourites, leave comments (including timestamped notes), and use a dedicated `/playlist` page to reorder and control playback queues.

Built with **Next.js 16 (App Router)**, **React 19**, and **TypeScript (strict mode)**, deployed on **Vercel** with **Cloudflare R2** (media), **Cloudflare D1 + Drizzle ORM** (database), **BetterAuth** (auth), **Resend** (email), and **Content Collections** (`@content-collections/core`).

## Architecture & File Structure

### Dependency Direction & Boundaries

`src/app/` → `src/modules/` → `src/components/` & `src/lib/`

- **`src/components/` (Domain-Agnostic UI Primitives):** Reusable presentation and HTML/layout primitives (`Card/`, `Alert/`, `Headings/`, `PageControls/`, `Slider/`, `Tooltip/`, `buttons/`, `layout/`). Primitives may include their own UI/layout React Context (e.g., heading outline depth, tooltip state), and must **never** import from `src/modules/`. Always inspect existing `src/components/` primitives before creating new ones—never place generic UI primitives or layout contexts inside `src/modules/`.
  - **Folder casing:** Use `PascalCase/` for a single component or tight primitive family (`Card/`, `Alert/`, `Headings/`) and `lowercase/` for category buckets holding multiple distinct components (`buttons/`, `layout/`).
- **`src/modules/<module>/` (Product & Business Domains Only):** Self-contained app features tied to domain models, routes, or user flows (`player/`, `auth/`, `comments/`, `favourites/`, `breadcrumbs/`). Do **not** create modules for generic UI concerns (e.g., headings, modals, typography, layout). Expose a clean public API via `src/modules/<module>/index.ts` and avoid deep cross-module imports.
- **`src/app/`:** Lean App Router pages (prefer Server Components), layouts, and thin route handlers (`src/app/api/`). Put shared route helpers in `src/utils/api/` and domain helpers in `src/modules/<module>/utils/`.
- **`src/lib/` & `src/theme/`:** App-wide infrastructure (`routes.ts`, `utils.ts`, `auth.ts`, `db/`) and theme tokens.
- **`tests/` & `content-collections.ts`:** Unit tests (`node:test`) and static music metadata config.

### Required Subfolder Placement (Modules & Compound Components)

Never dump Providers, Contexts, hooks, or style maps directly at a module or component root—organize files into these standard subfolders:

- `components/`: React functional components (`PascalCase.tsx`). Compound or complex components (in `src/components/<ComponentName>/` or `src/modules/<module>/components/<ComponentName>/`) use a dedicated folder with `index.ts` (public exports only), `<ComponentName>.tsx`, `<SubPart>.tsx`, `styles.ts`, and private hooks/utils (not re-exported from `index.ts`); promote helpers to module `hooks/` or `utils/` once shared by a second component.
- **Nested primitive sub-features:** A cohesive, domain-agnostic sub-feature may live inside a primitive family (for example, `src/components/Headings/content-level/`) when it supports that primitive rather than an app business domain. Keep its provider, context, hooks, and wrapper components scoped to that sub-feature and expose its public API from its `index.ts`; it does not need to become a `src/modules/` feature. For small, tightly coupled sub-features, these files may be colocated in the sub-feature folder instead of repeating the standard `context/` and `hooks/` subfolders.
- `context/`: **All** React Contexts, `<Name>Provider.tsx`, and consumer hooks (`use<Name>.ts`), re-exported together via `context/index.ts`.
- `hooks/`: Behavioral and derived hooks (`use*.ts`)—not raw context accessors.
- `utils/`: Pure helpers, data mappers, and API/query helpers (`camelCase.ts`).
- `styles/`: Style maps, CSS modules, and Tailwind variant definitions.
- `types.ts`: Scoped TypeScript types and interfaces.
- `features/<feature>/`: For large modules with 2+ sub-domains only—repeats this exact subfolder layout.

## Media Storage & Streaming Rules

- **Cloudflare R2**: Bucket `gamma-media` (America East). Local dev media lives flat at `developer-assets/media/<slug>.<extension>` (gitignored); metadata and cover art live in `protected-assets/music/`.
- **Production Streaming (Imperative)**: Production audio must stream directly from Cloudflare R2 to the browser and **never** proxy/relay bytes through Next.js/Vercel. App stream routes may only issue short-lived signed R2 redirects, and the player must recover from expired signed URLs by retrying the stable app stream URL.
- **Storage Switching & Sync**: Local playback defaults to filesystem; `MEDIA_STORAGE=r2` switches the stream route to R2 (must support HTTP byte ranges for seeking). Use `scripts/sync-media.sh push|pull` (append `--execute` to transfer).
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
