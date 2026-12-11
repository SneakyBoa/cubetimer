# Speedcubing Timer — Project Plan

## Goal
Build a clean, distraction-free browser-based speedcubing timer for personal practice using only HTML, CSS, and JavaScript.

## Who it is for
Speedcubers who want a fast, minimal practice timer on desktop or mobile without visual clutter or complex setup.

## Must-have features
1. **Standard hold-and-release timer**: Support spacebar and touch inputs—hold until the timer signals ready, release to start, and tap any key or the screen to stop.
2. **Speedcubing rolling averages**: Automatically calculate and display trimmed rolling averages for Ao5, Ao12, Ao50, Ao100, and Ao1000 alongside the solve history.
3. **Persistent browser storage**: Automatically save solve times to `localStorage` so history and long-term averages persist across page refreshes.

## Nice-to-haves
- Toggleable 15-second WCA inspection timer
- Solve management (delete solves, clear session, `+2` and `DNF` penalties)
- Scramble generator (starting with 3x3)
- Multiple sessions and puzzle categories
- Theme customization (e.g., dark/light mode)

## Out of scope
- External frameworks, libraries, or build steps (pure HTML, CSS, and JavaScript only)
- Backend services, user accounts, or cloud syncing
- Hardware integrations (Stackmat timers, Bluetooth smart cubes)
- Social features, leaderboards, or tournament management

