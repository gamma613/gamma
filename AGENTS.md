# AI Assistant Guide & Context (GEMINI.md)

Welcome to **Gamma**, a modern music streaming and playlist web application. This file provides architectural context, coding rules, and development guidelines for AI assistants working in this repository.

---

## 1. Project Overview & Architecture

Gamma is built with **Next.js (App Router)**, **React 19**, and **TypeScript**, focused on delivering a rich, accessible audio player experience.

### Key Directories

- **`src/app/`**: Next.js App Router pages and layouts (`/music`, `/playlist`, etc.).
- **`src/modules/player/`**: Core player module containing playback state, React context, queue management, audio controls, and player-specific UI features.
- **`src/components/`**: Modular, reusable UI components (`Card`, `Headings`, `PageControls`, `Slider`, `Tooltip`, `buttons/`, `layout/`, etc.).
- **`src/lib/`**: Shared routing definitions (`ROUTES`), helper utilities, and app configurations.
- **`src/theme/`**: Theme tokens and styling definitions.
- **`tests/`**: Unit tests using Node.js's native test runner (`node:test`).
- **`content-collections.ts`**: Static content metadata configuration for music items.

### Media storage

- Cloudflare R2 bucket: `gamma-media` (America East location).
- Local audio/video development copies live flat under `developer-assets/media/`, named `<slug>.<extension>`; media files are gitignored and the directory README is committed to explain their purpose. Music metadata and cover art remain under `protected-assets/music/`.
- Local and R2 audio/video files always live flat at their respective media roots, named `<slug>.<extension>`. The R2 audio reader fetches `<slug>.mp3` directly. Use `scripts/sync-media.sh push|pull` to preview directional copies; append `--execute` to transfer. It uses available checksums and does not delete destination-only files.
- The project README documents the rclone upload command for future MP3/MP4 files.
- Local audio playback defaults to filesystem. `MEDIA_STORAGE=r2` switches the server-side stream route to R2; configure credentials in ignored `.env.local`. Use a separate bucket-scoped Object Read Only token for playback, never the write-enabled rclone token. The route must continue supporting HTTP byte ranges for seeking.
- **Imperative: production audio must stream directly from Cloudflare R2 to the browser and must never pass through Next.js/Vercel.** The app route may issue a short-lived signed R2 redirect, but must not fetch and relay audio bytes. The player should recover from an expired signed URL by retrying the stable app stream URL to obtain a fresh redirect.
- Do not commit Cloudflare R2 credentials. Use local environment files such as `.env.local` (ignored by `.gitignore`) or local rclone configuration. Never expose R2 credentials to browser code.

---

## 2. Technology Stack & Key Libraries

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4, `clsx`, `tailwind-merge` (`cn` helper)
- **UI Primitives**: Radix UI, Shadcn UI patterns, FontAwesome icons
- **Drag & Drop**: `@dnd-kit` (sortable queues and playlists)
- **Audio & Media**: `react-player` and native HTML5 Audio
- **Content Management**: Content Collections (`@content-collections/core`)
- **Testing**: Node.js native test runner (`node --test`)
- **Linting & Formatting**: ESLint 9 + Prettier
- **Auth**: BetterAuth
- **Email**: Resend

---

## 3. Standard Development Commands

When suggesting or executing commands, use these standard project scripts:

```bash
# Start local development server
npm run dev

# TypeScript type checking
npm run tsc

# Linting and automatic fixing
npm run lint
npm run lint:fix

# Code formatting
npm run format
npm run format:fix

# Run unit tests
npm run test

# Production build
npm run build
```

---

## 4. Coding Conventions & AI Directives

1. **TypeScript First**:
   - Provide explicit types/interfaces for component props, player actions, and state.
   - Avoid `any` where possible.
2. **Code organization**
   - Prefer PascalCase for component files, matched to the component name.
   - Prefer camelCase for other files.
   - `src/app` should be kept lean.
   - `src/app/api` should generally only contain routes. Additional code (helpers, etc) should be placed elsewhere - for example, into `src/utils/api` if its generally shaerd code, or into `src/modules/{moduleName}/src/utils/api`
     ****- Otherwise the remainder of /app should be for pages - which should be lean and generally server compoennts - and potentially also route layouts, route-level guards, etc.
3. **Component Architecture**:
   - Keep components modular. Separate pure UI display from player business logic.
   - Domain-specific features belong inside `src/modules/<feature>/`, while generic UI belongs in `src/components/`.
4. **Styling**:
   - Use Tailwind CSS utility classes. Combine conditional classes using `cn(...)` (`clsx` + `tailwind-merge`).
5. **Accessibility (a11y)**:
   - Ensure interactive controls (play/pause, sliders, drag handles) have appropriate ARIA attributes, semantic roles, and keyboard navigation support.
6. **Quality Checks**:
   - Always verify that new or modified files pass `npm run tsc` or `npm run lint`.
7. **Dependencies**:
   - Do not install new third-party npm packages without checking with the user first.

---

## 5. Roadmap & Wishlist (Long-term Development Goals)

Use this section to track upcoming features, architectural ideas, and long-term polish items. Check them off as they are completed.

### Audio & Playback Features

- [ ] Implement browser Media Session API (lockscreen controls, notifications, artwork metadata)
- [ ] Add persistent player state across sessions / browser refreshes (e.g. `localStorage` queue sync)
- [ ] Keyboard shortcuts for global playback (Space to play/pause, arrows to skip/seek, M to mute)
- [ ] Audio visualizer / waveform display

### Playlists & Library Management

- [ ] Enhanced playlist drag-and-drop reordering with animations
- [ ] Search and sorting options for the music library index page

### UI & Polish

- [ ] Optimistic playback state updates
- [ ] Expanded dark/light mode accents and customizable player color themes

### Community, Auth & Downloads

- [ ] Add more sharing options
- [ ] Timeline-anchored comments (Mixcloud-style comments tied to specific timestamps in a track)
- [ ] Comments also appear on media item page
- [ ] Comment moderation (spam filtering or manual approval)****
- [ ] Show a listen count for tracks

---

_(Feel free to edit, add, or remove items from the wishlist above at any time.)_
