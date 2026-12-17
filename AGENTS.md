# Gamma613 — AI Assistant Context

Gamma613 is a personal music streaming web app built for a hobbyist DJ to share original tracks and mixes. Listeners can stream audio, download tracks, mark favourites, leave timestamped comments, and reorder playback queues on `/playlist`.

Built with **Next.js 16 (App Router)**, **React 19**, and **TypeScript (strict mode)**, deployed on **Vercel** with **Cloudflare R2** (media), **Cloudflare D1 + Drizzle ORM** (database), **BetterAuth** (auth), **Resend** (email), and **Content Collections** (`@content-collections/core`).

## Media Storage & Streaming Rules

- **Cloudflare R2:** Bucket `gamma-media` (America East). Local dev media lives flat at `developer-assets/media/<slug>.<extension>` (gitignored); metadata and cover art live in `protected-assets/music/`.
- **Production Streaming (Imperative):** Production audio must stream directly from Cloudflare R2 to the browser—**never** proxy bytes through Next.js/Vercel. App stream routes may only issue short-lived signed R2 redirects, and the player must recover from expired URLs by retrying the stable app stream URL.
- **Storage Switching & Sync:** Local playback defaults to filesystem; `MEDIA_STORAGE=r2` switches the stream route to R2 (must preserve HTTP byte ranges). Sync via `scripts/sync-media.sh push|pull` (append `--execute` to transfer).
- **Security:** Never commit R2/D1 credentials or expose them to client code. Store secrets in `.env.local` and use a bucket-scoped Object Read-Only token for playback (never the write-enabled rclone token).

## Architecture & File Structure

### Dependency Direction & Boundaries

Preferred dependency diretion for new code:

`src/app/` → `src/modules/` → `src/components/` & `src/lib/`

Higher layers may import directly from lower layers. Keep existing reverse dependencies scoped to their current integrations, such as access providers composing domain permission hooks and localized primitives using the locales module.

- **`src/app/`** owns App Router pages, layouts, and thin route handlers. Prefer Server Components and place shared route helpers in `src/utils/api/`.
- **`src/domains/<domain>/`** owns product and business capabilities such as customers, products, and users. Keep domain views, permissions, and data helpers with the owning domain.
- **`src/modules/<module>/`** owns app-wide capabilities such as auth, access, localization, and feedback.
- **`src/components/`** owns reusable presentation, interaction, and layout primitives, including UI contexts. Check for an existing primitive before adding one. Keep new primitives independent of domains and modules.
- **`src/theme/`** owns app-wide theme configuration, styles, and design tokens.
- Import across domain and module boundaries through their public `index.ts` exports or an established subpath entry point. Use the existing `src/*` alias for cross-tree imports and relative imports within a slice.
- **`src/lib/`:** App-wide infrastructure (database, auth, routing constants, shared etc).
- **`content-collections.ts`:** Static content configuration.

### Internal Sub-Tree & Colocation (Modules, Domains & Compound Components)

Organize multi-file domain slices and compound components using a consistent `kebab-case/` sub-tree rather than dumping files at the root, and **colocate unit tests (`*.test.ts(x)`) and Storybook stories (`*.stories.tsx`) directly alongside the source files they cover** (never export them from `index.ts`):

- `components/`: React functional components (`PascalCase.tsx`). Compound or complex components use a dedicated `kebab-case/` folder with `index.ts` (public exports only), `<ComponentName>.tsx`, `<SubPart>.tsx`, `styles.ts`, colocated `*.stories.tsx` / `*.test.tsx`, and unexported private hooks/utils (promote to slice-level `hooks/` or `utils/` once shared).
- **Primitive sub-features:** Cohesive UI sub-capabilities inside a primitive live in a `kebab-case/` subfolder with a public `index.ts`, colocating their context, provider, hook, and components together.
- `context/`: Shared React Context definitions (`<Name>Context.tsx`), providers (`<Name>Provider.tsx`), and consumer hooks (`use<Name>.ts`), re-exported via `context/index.ts`. Small, self-contained contexts (under ~200 lines) may stay colocated in a single `<Name>Provider.tsx` file.
- `hooks/`: Behavioral and derived hooks (`use*.ts`)—not raw context accessors.
- `utils/`: Pure helpers, data mappers, and API/query helpers (`camelCase.ts`).
- `styles/`: Style maps, CSS modules, etc.
- `types.ts`: Scoped TypeScript types and interfaces.
- `features/<feature>/`: For large domain slices with 2+ sub-domains only—repeats this exact sub-tree layout.

## Coding Conventions

- **TypeScript:** Strict explicit types/interfaces for props, actions, and state; avoid `any`.
- **Naming:** `kebab-case` for all folders (`card/`, `headings/`, `content-level/`, `navigation/`); `PascalCase` for component files (`Card.tsx`, `IconButton.tsx`, `IconButton.stories.tsx`); `camelCase` for non-component files (`styles.ts`, `useAppRouter.ts`).
- **Accessibility:** Interactive controls require proper ARIA attributes, semantic roles, and keyboard navigation.
- **Verification & Dependencies:** Run `npm run lint` and `npm run tsc` after changes unless instructed otherwise. Ask before installing new npm packages.
- **Conditional Logic:** Prefer `{condition && (...)}` over `{condition ? (...) : null}` in JSX. Never nest ternaries (`a ? b : c ? d : e`); use an inline IIFE (`(() => { ... })()`), lookup map, or `if / else`.
- **Components & Styling:** Separate pure UI from business logic.
- Use Tailwind CSS v4 utilities, `cn(...)` (`clsx` + `tailwind-merge`), Radix/Shadcn UI patterns, and FontAwesome icons.

### TypeScript Comments & Ordering

- **Comments:** Use `// Comment` for single-line inline comments (≤80 chars). For multi-line comments (>80 chars), put the opening and closing delimiters on their own lines and start each text line with `*`.
- **JSDoc & business rules:** Document the purpose and fields/params of types and functions with JSDoc. Documentation for a constant or variable is optional. When you document one, place a JSDoc comment directly above its declaration, using `/** Comment */` for a single line. Use inline comments for business rules within the implementation.
- **Alphabetical ordering:** Order named parameters, destructured variables, dependency arrays, and object/component props alphabetically, except:
  - JSX `key` (always first)
  - `className` / `cn(...)` values
  - Size sequences (`xs`, `sm`, `md`, `lg`, etc.), which go lowest-to-highest
