# 🚀 Fokusin

**A sci-fi Pomodoro timer built for fun with GPT-6.3 Astra.**

![React](https://img.shields.io/badge/React-19-0C1220?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0C1220?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7-0C1220?logo=vite)
![Three.js](https://img.shields.io/badge/Three.js-0C1220?logo=threedotjs)

Pick a task, start a focus session, and watch the sun rise over Earth. With Auto Journey on, each completed session takes you closer to the next stop on your route.

![Fokusin dashboard with a 25-minute focus timer above Earth, a daily goal, and an active task](docs/img/screenshot-2026-12-18_13-08-53-google-chrome.png)

## About

Fokusin started with a simple question. What would a Pomodoro timer look like from the cockpit of a spacecraft? The countdown sits inside a glowing reactor, your tasks stay within reach, and the view outside changes as you work. Everything runs in your browser.

## Features

- **Pomodoro timer** — Start with 25 minutes of focus, a 5-minute short break, and a 15-minute long break after four focus sessions. Customize the timing and choose which phases start automatically.
- **Tasks** — Add a task, select it to pin it at the top, and track completed sessions. The task active when a focus session ends gets the credit.
- **Daily Mission** — Set a goal of 1–50 sessions and see how much time you spent focusing. The default is eight sessions. Progress resets at local midnight and your target carries over.
- **Space Journey** — Visit Earth, the Moon, Mars, Jupiter, or Saturn at any time. Build a repeating route and choose how many focus sessions to spend at each stop.
- **3D reactor** — The rings respond to timer progress and change color during breaks. A lightweight fallback keeps the timer visible without WebGL.
- **Space events** — Watch for passing starfighters, satellites, meteor showers, space stations, solar flares, and eclipses. Events appear less often during focus sessions.
- **Spaceship cursor** — A small ship leaves a cyan trail as you move the mouse. Turn on **Reduce motion** in Settings for a quieter view.

**Try a short journey.** Click the planet in the header, open **Auto Journey**, and set your route to Earth → Mars → Saturn. With two sessions per stop, your fourth completed focus session brings you to Saturn.

## Screenshots

<table>
  <tr>
    <th>Short break</th>
    <th>Long break</th>
  </tr>
  <tr>
    <td width="50%"><img src="docs/img/screenshot-2026-12-18_13-09-15-google-chrome.png" alt="Five-minute short break with a violet reactor"></td>
    <td width="50%"><img src="docs/img/screenshot-2026-12-18_13-09-27-google-chrome.png" alt="Fifteen-minute long break above Earth's horizon"></td>
  </tr>
  <tr>
    <th>Space Journey</th>
    <th>Settings</th>
  </tr>
  <tr>
    <td><img src="docs/img/screenshot-2026-12-18_13-09-47-google-chrome.png" alt="Destination gallery for Earth, the Moon, Mars, Jupiter, and Saturn"></td>
    <td><img src="docs/img/screenshot-2026-12-18_13-10-25-google-chrome.png" alt="Timer durations, automatic starts, sound, and animation settings"></td>
  </tr>
</table>

## Tech stack

| Area | Tools |
| --- | --- |
| Interface | React, TypeScript, Tailwind CSS, shadcn/ui, Radix UI, Lucide React |
| Graphics and motion | Three.js, React Three Fiber, Drei, Motion |
| State and storage | Zustand Persist, browser local storage |
| Development | Vite, pnpm |

## Getting started

Install Git, Node.js 22.12 or later, and pnpm. Then run these commands in a terminal.

```sh
git clone https://github.com/ragam20/fokusin.git
cd fokusin
pnpm install
pnpm dev
```

Open the local URL printed by Vite. No account, API key, or database setup is required.

## Available scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server. |
| `pnpm typecheck` | Check TypeScript without emitting files. |
| `pnpm build` | Check types and create the production build in `dist/`. |
| `pnpm preview` | Serve the production build locally after running `pnpm build`. |

## Local storage and privacy

Fokusin saves your timer, tasks, daily progress, travel route, and settings in your browser's local storage under `fokusin`. A running timer uses its saved end time to recover after a refresh. If it expired while you were away, Fokusin counts the session once and applies your auto-start settings when you return.

Data stays in the browser profile and site where you use Fokusin. It does not sync across devices. Clearing site data removes your saved progress.

## Built for fun

I built Fokusin with **GPT-6.3 Astra** to explore how AI could help turn a familiar productivity tool into a small space adventure. The timer is the practical part. The occasional starfighter flying past your desk is just for fun.
