# Speedcubing Timer — Roadmap

Each milestone produces a working version you can open directly in a browser (`index.html`) and test.

## Milestone 1: Minimal Working Timer (Keyboard MVP)
- [x] Create basic project structure (`index.html`, `style.css`, `app.js`)
- [x] Display a centered, distraction-free timer (`0.00`) using high-precision timing (`performance.now()`)
- [x] Implement standard spacebar controls: hold until ready (visual cue), release to start, press any key to stop
- [x] **Browser test:** Open `index.html`, hold spacebar until ready, release to start, tap any key to stop, and verify accurate elapsed time

## Milestone 2: Touch Controls & Solve History
- [x] Add touch/pointer support (hold screen until ready, release to start, tap screen to stop) while preventing accidental scrolling or text selection
- [x] Store completed solves in the current session and render a clean, minimal solve list
- [x] Dim or hide UI chrome while the timer is running to keep the view distraction-free
- [x] **Browser test:** Complete solves with both spacebar and touch (or DevTools mobile emulation) and confirm each time is recorded in the list

## Milestone 3: Speedcubing Rolling Averages (Ao5–Ao1000)
- [x] Implement trimmed rolling average calculations for **Ao5**, **Ao12**, **Ao50**, **Ao100**, and **Ao1000** (dropping the fastest and slowest 5%, rounded up)
- [x] Display the averages in a clean stats bar, showing `-` until enough solves exist for each metric
- [x] **Browser test:** Record 5+ solves and verify Ao5 drops the best and worst time and updates automatically after every solve

## Milestone 4: Persistent Storage & Polish
- [x] Save solve history automatically to `localStorage` after each solve and load it on startup
- [x] Recalculate all rolling averages immediately from saved solves on page load
- [x] Polish responsive layout, tabular numerals (no jitter while counting), and clear visual states (idle, holding, ready, running)
- [x] **Browser test:** Record several solves, refresh and reopen the browser tab, and verify all times and rolling averages remain intact

