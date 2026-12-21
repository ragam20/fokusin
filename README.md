# 🚀 Fokusin

**A sci-fi Pomodoro timer built for fun with GPT-6.3 Astra.**

![React](https://img.shields.io/badge/React-19-0C1220?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0C1220?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7-0C1220?logo=vite)
![Three.js](https://img.shields.io/badge/Three.js-0C1220?logo=threedotjs)

Pick a task, put on a soundscape, and start the timer. With Auto Journey enabled, each completed focus session moves your ship closer to the next planet on your route. Fokusin runs in your browser with no account or backend required.

![Fokusin above Earth with Learn Go selected and four of eight daily focus sessions complete](docs/img/new_ui.png)

## Focus and tasks

- **Timer** — Start with 25 minutes of focus, a 5-minute short break, and a 15-minute long break after four focus sessions. Customize durations, automatic starts, sounds, and desktop notifications in **Settings**.
- **Tasks** — Select a task to pin it above the list. If you switch tasks mid-session, the task selected when the timer finishes gets the credit.
- **Reset sessions** — Open a task’s **⋯** menu and choose **Reset sessions** to set its count to zero. This also works on completed tasks and leaves the timer, Daily Mission, and Auto Journey progress intact.
- **Daily Mission** — Aim for eight sessions a day or set your own target from 1 to 50. Progress resets at local midnight and your target carries over.

## Music

Open the **Music** tab beside **Tasks** to choose a soundtrack without leaving the timer.

![Music tab showing the Deep Space visualizer, playback controls, and queue against Saturn’s rings](docs/img/music_tab.png)

- **Ambient** — Listen offline with Deep Space, Engine Hum, or Brown Noise.
- **Your queue** — Import local audio files or paste multiple HTTPS links at once. Mix direct audio, live radio, and individual YouTube videos. Drag tracks to reorder them or tap the heart to save favorites.
- **Timer sync** — Enable **Sync with focus timer** to play during focus sessions and pause during breaks. Leave it off to control playback yourself.

YouTube videos stay visible when you switch between **Tasks** and **Music**. Switching to another browser tab pauses YouTube playback.

## Space Journey

Open the planet menu in the header to explore [all nine destinations](docs/img/journey-gallery.webp). Choose **Travel here** to switch immediately. To try **Auto Journey**, start on Earth and set your route to Earth → Mars → Saturn with two sessions per stop. Finish four focus sessions to reach Saturn.

**Whirlpool Galaxy** imagines [M51](https://npr.brightspotcdn.com/dims4/default/e8f40ff/2147483647/strip/true/crop/2382x1650+0+0/resize/1760x1220!/format/webp/quality/90/?url=https%3A%2F%2Fnpr-brightspot.s3.amazonaws.com%2Fc7%2Fbb%2Facea0d8549258894fa49cb18ab1b%2Fscreenshot-2023-10-27-at-4-56-23-pm.png) edge-on. In this AI-generated view, a dark dust lane cuts across the golden core. Starlight drifts along the disk as blue stars and pink clusters twinkle. The core sits between the timer and the task panel on desktop and [just below the timer on mobile](docs/img/whirlpool-mobile.webp).

To add Whirlpool to a saved route, open **Auto Journey**, choose **Add Whirlpool**, and save your changes.

The reactor rings follow the countdown and change color during breaks. Watch for satellites, starfighters, and meteor showers, or turn on **Reduce motion** for a quieter view. A lightweight timer display takes over when WebGL is unavailable.

### Journey Colors

Open **Space Journey → Colors** to give each destination its own accent. Choose a destination, then pick a preset to preview all three timer modes. Fokusin saves your choice immediately and applies it whenever you arrive, including on Auto Journey.

| Whirlpool Galaxy with Azure (default) | Whirlpool Galaxy with Rose |
| --- | --- |
| ![Blue Focus timer and task controls with Azure](docs/img/whirlpool-azure.webp) | ![Pink Focus timer and task controls with Rose against the same galaxy](docs/img/whirlpool-rose.webp) |

The [Journey Colors guide](docs/journey-colors.md) shows the desktop and mobile controls, lists all nine presets, and explains how to reset one destination.

<details>
<summary>More screenshots · Breaks with Rose and timer settings</summary>

| Short break | Long break | Settings |
| --- | --- | --- |
| ![Five-minute break with a light pink ring](docs/img/short-break.webp) | ![Fifteen-minute break with a violet ring](docs/img/long-break.webp) | ![Timer durations, automatic starts, sound, and animation settings](docs/img/screenshot-2026-12-18_13-10-25-google-chrome.png) |

</details>

## Getting started

Install Git, Node.js 22.12 or later, and pnpm. Then run these commands in a terminal.

```sh
git clone https://github.com/ragam20/fokusin.git
cd fokusin
pnpm install
pnpm dev
```

Open the local URL printed by Vite.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server. |
| `pnpm typecheck` | Check TypeScript without emitting files. |
| `pnpm build` | Check types and create the production build in `dist/`. |
| `pnpm preview` | Serve the production build locally after running `pnpm build`. |

## Storage and privacy

Fokusin saves the timer, tasks, daily progress, travel route, destination colors, and settings in local storage under `fokusin`. The music queue, favorites, and playback preferences use `fokusin-radio`. Imported audio files stay in IndexedDB.

A running timer uses its saved end time to recover after a refresh. If it expired while you were away, Fokusin counts the session once and applies your auto-start settings when you return.

Saved data is specific to the site and browser profile. Clearing site data removes it, including imported tracks. Online streams connect directly to their providers. Adding a YouTube link requests the video title from YouTube, and playback uses the embedded YouTube player.

## Tech stack

| Area | Tools |
| --- | --- |
| Interface | React, TypeScript, Tailwind CSS, shadcn/ui, Radix UI, Lucide React |
| Graphics and motion | Three.js, React Three Fiber, Drei, Motion |
| Audio and video | Web Audio API, HTML Audio, YouTube IFrame Player API |
| State and storage | Zustand Persist, local storage, IndexedDB |
| Development | Vite, pnpm |

## Built for fun

I built Fokusin with **GPT-6.3 Astra** to find out what a Pomodoro timer might look like from the cockpit of a spacecraft. The timer helps me focus. The occasional starfighter flying past my desk is just for fun.
