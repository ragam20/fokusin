# 🚀 Fokusin

**A sci-fi Pomodoro timer built for fun with GPT-6.3 Astra.**

![React](https://img.shields.io/badge/React-19-0C1220?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0C1220?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7-0C1220?logo=vite)
![Three.js](https://img.shields.io/badge/Three.js-0C1220?logo=threedotjs)

Pick a task, put on a soundscape, and start a focus session. With **Auto Journey** on, each completed session takes you closer to the next planet on your route. Fokusin runs in your browser without an account or backend.

[Timer views](#timer-views) · [Tasks](#focus-and-tasks) · [Music](#music) · [Space Journey](#space-journey) · [Mobile](#mobile-experience) · [Settings](#settings) · [Getting started](#getting-started)

![Fokusin above Earth with the lunar lander task selected, four of eight daily sessions complete, and one session left to reach Mars](docs/img/dashboard.webp)

## Timer views

Open **View** beside **Settings** and select a preview. The countdown keeps running, and Tasks and Music stay available. Fokusin remembers your view across destinations and after a refresh.

<p align="center">
  <img src="docs/img/timer-view.webp" width="440" alt="Timer View dialog with Full selected and previews for Compact, Timer only, and Flip over Whirlpool Galaxy">
</p>

| Full · Whirlpool Galaxy | Compact · Mars |
| --- | --- |
| ![Full view with a blue timer ring and orbiting lights beside the galaxy](docs/img/whirlpool-azure.webp) | ![Compact timer with two electron orbits and a frosted glass face above Mars](docs/img/timer-compact.webp) |
| The default atom has layered rings that track the countdown. | A smaller atom blurs the scenery behind the digits while keeping the time and status sharp. |
| **Timer only · Crescent Nebula** | **Flip · Jupiter** |
| ![White digits and a thin pink progress line over the Crescent Nebula](docs/img/timer-only.webp) | ![Four split-flap digits on translucent panels above Jupiter](docs/img/timer-flip.webp) |
| The time sits directly over the sky. The colon and progress line follow your accent color. | Only the digits that change flip each second. **Reduce motion** makes the updates instant. |

## Focus and tasks

Start with **25 minutes of focus** and a **5-minute short break**. Every fourth focus session earns a **15-minute long break**. You can change these intervals in [Settings](#settings).

- **Choose a task.** Type your first task and press Enter. Use **+** to add more. Select a title to highlight the active task in place, then press **Start**. If you switch tasks mid-session, the task selected when the timer finishes gets the credit.
- **Reorder tasks.** Drag the handle to the left of a checkbox or choose **Move up** or **Move down** from the **⋯** menu. Fokusin remembers the order within each group after a refresh. Check a task to move it to the end of **Completed**. Uncheck it to move it to the end of **Todo**.
- **Set your Daily Mission.** Use the pencil to change the default goal of eight sessions to any value from 1 to 50. Progress resets at local midnight. Your target carries over.
- **Reset a session count.** Open a task’s **⋯** menu and choose **Reset sessions**. This also works for completed tasks. It leaves the timer, Daily Mission, and Auto Journey progress intact.
- **Make room for more tasks.** Use the diagonal arrows beside the Tasks and Music tabs to hide Daily Mission and the music visualizer. Both tabs share this setting until you refresh.
- **Fold the list.** Select **Todo** or **Completed** to show or hide that group. The arrow beside **+** folds the entire list. Select **+** to open the list and **Todo** together. Switching tabs keeps each group as you left it. After a refresh, **Todo** is open and **Completed** is closed.

<details>
<summary>See Daily Mission, task actions, and the expanded and collapsed lists</summary>

| Active and completed tasks | Reset sessions |
| --- | --- |
| ![Daily Mission at 50 percent above three open tasks and one completed task](docs/img/tasks.webp) | ![Task menu showing Edit, Reset sessions, and Delete](docs/img/task-actions.webp) |
| **Expanded panel** | **Collapsed list** |
| ![Five open tasks and a completed task with Daily Mission hidden](docs/img/tasks-expanded.webp) | ![Task list folded to its title, count, add button, and arrow below Daily Mission](docs/img/tasks-collapsed.webp) |

</details>

## Music

Open **Music** beside **Tasks** to choose a soundtrack. Turn on **Sync with focus timer** to play during focus sessions and pause during breaks.

![Deep Space playing with the visualizer, queue, and timer sync visible beside a running countdown over Saturn](docs/img/music.webp)

- **Ambient** includes three offline sounds. Choose Deep Space, Engine Hum, or Brown Noise.
- **Queue** holds your tracks. Use **Add links** for one or more HTTPS audio streams, radio stations, or individual YouTube videos. Use **Local files** for audio on your device. Drag tracks to reorder them.
- **Favorites** collects tracks you mark with the heart.
- **Expand panel** hides the visualizer and gives the queue more room. The arrow beside **Ambient** folds just the tracks, leaving playback, import, and sync controls visible. Adding tracks opens **Queue** again.

Tasks and Music remember their own open or closed lists as you switch tabs. Both lists reopen on refresh. YouTube videos stay visible when you switch between Tasks and Music. Switching to another browser tab pauses YouTube playback.

<details>
<summary>Compare Ambient, Favorites, and the two list controls</summary>

| Ambient | Favorites |
| --- | --- |
| ![Ambient list with Deep Space, Engine Hum, and Brown Noise](docs/img/music-ambient.webp) | ![Favorites filtered to the two tracks marked with a heart](docs/img/music-favorites.webp) |
| **Expanded queue** | **Collapsed list** |
| ![Expanded music panel with five tracks and playback controls visible](docs/img/music-expanded.webp) | ![Collapsed Favorites list with player, category tabs, import buttons, and sync switch visible](docs/img/music-collapsed.webp) |

</details>

## Space Journey

Open the planet menu in the header to explore nine destinations. Select **Travel here** to move immediately, or choose **Auto Journey** to travel as you finish focus sessions.

To try the route shown below, start on Earth and turn on **Auto Journey**. Arrange the stops as **Earth → Mars → Saturn**, set **Focus sessions per stop** to two, and select **Save changes**. Two sessions take you to Mars and two more take you to Saturn. The route then loops back to Earth. To include the galaxy, select **Add Whirlpool** before saving.

| Destinations | Auto Journey |
| --- | --- |
| ![All nine destinations with Whirlpool Galaxy selected](docs/img/journey-gallery.webp) | ![Auto Journey route from Earth to Mars to Saturn with two focus sessions per stop and one left before Mars](docs/img/auto-journey.webp) |

**Whirlpool Galaxy** is an AI-generated interpretation of [M51](https://npr.brightspotcdn.com/dims4/default/e8f40ff/2147483647/strip/true/crop/2382x1650+0+0/resize/1760x1220!/format/webp/quality/90/?url=https%3A%2F%2Fnpr-brightspot.s3.amazonaws.com%2Fc7%2Fbb%2Facea0d8549258894fa49cb18ab1b%2Fscreenshot-2023-10-27-at-4-56-23-pm.png) seen edge-on. A dark dust lane cuts across the golden core. Blue stars and pink clusters twinkle along the disk. The core appears between the timer and task panel on desktop and [below the timer on a phone](docs/img/whirlpool-mobile.webp).

### Journey Colors

Open **Space Journey → Colors** to set an accent for any destination without traveling there. Each preset includes separate colors for Focus, Short break, and Long break. Your choice saves immediately and follows you on Auto Journey.

| Whirlpool Galaxy with Azure (default) | Whirlpool Galaxy with Rose |
| --- | --- |
| ![Blue Focus timer and task controls with Azure](docs/img/whirlpool-azure.webp) | ![Pink Focus timer and task controls with Rose against the same galaxy](docs/img/whirlpool-rose.webp) |

The [Journey Colors guide](docs/journey-colors.md) shows the desktop and mobile controls, lists all nine presets, and explains how to reset one destination.

<details>
<summary>See the color picker and both break colors for Rose</summary>

<p align="center">
  <img src="docs/img/journey-colors.webp" width="520" alt="Rose selected for Whirlpool Galaxy with all three phase colors in the preview">
</p>

| Short break | Long break |
| --- | --- |
| ![Five-minute break with a light pink ring](docs/img/short-break.webp) | ![Fifteen-minute break with a violet ring](docs/img/long-break.webp) |

</details>

## Mobile experience

Tap the four-square icon next to the gear to change views. The timer stays above Tasks and Music. Scroll down to reach the rest of the list.

| Full | Compact | Timer only | Flip |
| --- | --- | --- | --- |
| ![Full timer with the galaxy core just below the ring](docs/img/whirlpool-mobile.webp) | ![Compact timer above Daily Mission and a folded task list](docs/img/compact-mobile.webp) | ![Timer only with the Deep Space player underneath](docs/img/timer-only-mobile.webp) | ![Flip timer above an expanded task panel](docs/img/flip-mobile.webp) |

## Settings

Choose focus and break durations, set the long break interval, and decide whether each phase starts automatically. You can also enable sound and desktop notifications, adjust 3D visuals, or turn off random space events such as satellites, starfighters, and meteor showers.

**Reduce motion** follows your system preference and can also be enabled in Fokusin. A lightweight timer display takes over when WebGL is unavailable.

<details>
<summary>See all timer, notification, and animation settings</summary>

<p align="center">
  <img src="docs/img/settings.webp" width="360" alt="Settings with focus and break durations, automatic starts, sound, desktop notifications, 3D visualization, space events, and reduced motion">
</p>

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
