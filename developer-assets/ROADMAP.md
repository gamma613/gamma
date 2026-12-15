# Development roadmap and ideas

## Audio & Playback Features

- Implement browser Media Session API (lockscreen controls, notifications, artwork metadata)
- Add persistent player state across sessions / browser refreshes (e.g., localStorage queue sync)
- Keyboard shortcuts for global playback (Space to play/pause, arrows to skip/seek, M to mute)
- Audio visualizer / waveform display
- Let users choose a music visualizer, including none, with per-visualizer settings such as colours and opacity
- Save visualizer and background effect preferences to the database for logged-in users
- Build a mobile-safe music visualizer from precomputed analysis data stored and streamed directly from R2; keep native audio playback independent, and explore a separate live-analysis copy only if it can fall back without a per-session visual glitch

## Playlists & Library Management

- Enhanced playlist drag-and-drop reordering with animations
- Search and sorting options for the music library index page
  (Earlier version also listed: custom user-created playlists and local export/import (JSON / M3U), and a track lyrics or liner notes viewer)

## UI & Polish

- Breadcrumb navigation w/ the back button?
- Add icon slots to Button, so that we can apply labelled icons (favourite, comment, back, etc) and apply effectiveIconSize
- Abstract tablist (AuthModal)
- Standardize dialogs (both implementations have lots of hard coded classNames etc)
- Optimistic playback state updates
- Expanded dark/light mode accents and customizable player color themes
- Light mode?

## Backend

- Determine whether collections should be sent to db for better correlation of data, ex: comments

## Community, Auth & Downloads

- Add more sharing options
- See if there's a way to tie into mobile-device / browser native sharing (safari ios, etc)
- Timeline-anchored comments (Mixcloud-style comments tied to specific timestamps in a track)
- Show a listen count for tracks

## Comments

- As an admin, the front-end comment section allows me to click a single button to approve, hide, or delete any comment in the comment section.
- If possible to do securely, include in the email a "Delete" and "Approve" links whcih can be clicked without needing further authentication.
- Admin controls:
  - disable commenting.
  - hide commenting entirely.
- Comments on the now playing timeline
- Timeline view for comments on the music item page
- Comment spam filtering
- Hidden comments are not rendered for non-admin. Admin will see toggle button, revealing hidden comments which are initially **collapsed**
