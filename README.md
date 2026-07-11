# OtterOS

**"A gray-tested personal operating system for an overheated, romance-unstable research otter."**

OtterOS is a playful single-page web app that visualizes the internal state of "Otter Charles" — an overheated, sleep-deprived, romance-unstable research otter who uses GPT, Codex, Atlas, runtime workflows, football, fieldwork, and absurd self-observation to survive adulthood.

## Setup

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Features

- **System Status Dashboard** — Six editable status cards (ATP, Hydration, Sleep Debt, Salt Level, Romantic Brain, Codex Dependency) with progress indicators and severity levels
- **Active Process Monitor** — Process table inspired by Activity Monitor with suspend/resume/terminate/restart actions and toast notifications
- **Romantic CI** — Deterministic CI pipeline that evaluates messages before sending to romantic interests, featuring 7 rule checks, physical state toggles, and safe message generation
- **Emergency Protocol** — "I am about to send a stupid message" button with modal intervention, 12-hour cooldown timer, and safe message copy
- **Daily Mission** — Editable mission statement with task checklist, progress tracking, and persistent storage
- **Incident Log** — Chronological incident tracking with categories and severity levels

## Design

- Dark mode only — deep navy/charcoal with teal and seafoam accents
- Glass-morphism cards with subtle borders
- Terminal-inspired typography using monospace fonts
- macOS System Settings meets sci-fi research console aesthetic

## Tech Stack

- React 19
- Vite
- TypeScript
- Tailwind CSS 4
- Lucide React (icons)
- localStorage for all persistence

## Important Note

This is a **playful local-only project**. There is no backend, no database, no authentication, and no data leaves the browser. All state is stored in localStorage. Do not deploy this as a production service.
