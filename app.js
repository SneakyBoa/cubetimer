(() => {
  const HOLD_DURATION_MS = 300;
  const AVERAGE_SIZES = [5, 12, 50, 100, 1000];
  const STORAGE_KEY = "cube-timer:solves:v1";
  const SCRAMBLE_LENGTH = 20;
  const SCRAMBLE_FACES = ["U", "D", "L", "R", "F", "B"];
  const FACE_AXIS = { U: 0, D: 0, L: 1, R: 1, F: 2, B: 2 };
  const SCRAMBLE_MODIFIERS = ["", "'", "2"];

  const timerZoneEl = document.getElementById("timer-zone");
  const displayEl = document.getElementById("timer-display");
  const hintEl = document.getElementById("timer-hint");
  const solveListEl = document.getElementById("solve-list");
  const solveCountEl = document.getElementById("solve-count");
  const scrambleTextEl = document.getElementById("scramble-text");
  const scrambleRefreshEl = document.getElementById("scramble-refresh");
  const statEls = Object.fromEntries(
    AVERAGE_SIZES.map((size) => [size, document.getElementById(`stat-ao${size}`)])
  );

  // States: "idle" | "holding" | "ready" | "running" | "stopped"
  let state = "idle";
  let holdTimerId = null;
  let startTime = 0;
  let rafId = null;
  let activePointerId = null;

  // Stored in centisecond-truncated milliseconds, persisted to localStorage
  let solves = loadSolves();

  function loadSolves() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (value) => typeof value === "number" && Number.isFinite(value) && value >= 0
      );
    } catch {
      return [];
    }
  }

  function saveSolves() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(solves));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }

  function generateScramble(length = SCRAMBLE_LENGTH) {
    const moves = [];
    let prevFace = null;
    let prevAxis = null;
    let prevPrevAxis = null;

    for (let i = 0; i < length; i += 1) {
      const candidates = SCRAMBLE_FACES.filter((face) => {
        if (face === prevFace) return false;
        if (
          prevPrevAxis !== null &&
          prevAxis === prevPrevAxis &&
          FACE_AXIS[face] === prevAxis
        ) {
          return false;
        }
        return true;
      });

      const face = candidates[Math.floor(Math.random() * candidates.length)];
      const modifier =
        SCRAMBLE_MODIFIERS[Math.floor(Math.random() * SCRAMBLE_MODIFIERS.length)];

      moves.push(`${face}${modifier}`);
      prevPrevAxis = prevAxis;
      prevAxis = FACE_AXIS[face];
      prevFace = face;
    }

    return moves.join(" ");
  }

  function renderNewScramble() {
    scrambleTextEl.textContent = generateScramble();
  }

  function formatTime(ms) {
    const totalCentiseconds = Math.floor(ms / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60);

    const csStr = String(centiseconds).padStart(2, "0");
    if (minutes > 0) {
      const secStr = String(seconds).padStart(2, "0");
      return `${minutes}:${secStr}.${csStr}`;
    }
    return `${seconds}.${csStr}`;
  }

  /**
   * WCA-style trimmed rolling average of the most recent `size` solves.
   * Drops the fastest and slowest 5% (rounded up) and averages the rest.
   */
  function calculateTrimmedAverage(times, size) {
    if (times.length < size) return null;

    const recent = times.slice(-size).sort((a, b) => a - b);
    const trimCount = Math.ceil(size * 0.05);
    const kept = recent.slice(trimCount, size - trimCount);

    let sum = 0;
    for (let i = 0; i < kept.length; i += 1) {
      sum += kept[i];
    }

    // Round to nearest centisecond (10ms) to match standard WCA reporting
    return Math.round(sum / kept.length / 10) * 10;
  }

  function renderStats() {
    for (const size of AVERAGE_SIZES) {
      const avg = calculateTrimmedAverage(solves, size);
      const el = statEls[size];
      if (avg === null) {
        el.textContent = "-";
        el.classList.add("is-empty");
      } else {
        el.textContent = formatTime(avg);
        el.classList.remove("is-empty");
      }
    }
  }

  function createSolveElement(index, timeMs) {
    const li = document.createElement("li");
    li.className = "solve-item";

    const indexSpan = document.createElement("span");
    indexSpan.className = "solve-index";
    indexSpan.textContent = `#${index}`;

    const timeSpan = document.createElement("span");
    timeSpan.className = "solve-time";
    timeSpan.textContent = formatTime(timeMs);

    li.append(indexSpan, timeSpan);
    return li;
  }

  function renderAllSolves() {
    solveCountEl.textContent = String(solves.length);
    solveListEl.innerHTML = "";

    const fragment = document.createDocumentFragment();
    for (let i = solves.length - 1; i >= 0; i -= 1) {
      fragment.appendChild(createSolveElement(i + 1, solves[i]));
    }
    solveListEl.appendChild(fragment);
  }

  function prependSolve(timeMs) {
    solveCountEl.textContent = String(solves.length);
    solveListEl.prepend(createSolveElement(solves.length, timeMs));
  }

  function setState(nextState) {
    state = nextState;
    document.body.dataset.state = nextState;
    displayEl.dataset.state = nextState;

    if (nextState === "idle" || nextState === "stopped") {
      hintEl.textContent = "Hold Space or Touch to start";
    } else if (nextState === "holding") {
      hintEl.textContent = "wait";
    } else if (nextState === "ready") {
      hintEl.textContent = "Release to start";
    }
  }

  function tick() {
    if (state !== "running") return;
    const elapsed = performance.now() - startTime;
    displayEl.textContent = formatTime(elapsed);
    rafId = requestAnimationFrame(tick);
  }

  function beginHold() {
    setState("holding");
    holdTimerId = setTimeout(() => {
      holdTimerId = null;
      if (state === "holding") {
        displayEl.textContent = "0.00";
        setState("ready");
      }
    }, HOLD_DURATION_MS);
  }

  function cancelHold() {
    if (holdTimerId !== null) {
      clearTimeout(holdTimerId);
      holdTimerId = null;
    }
    activePointerId = null;
    if (state === "holding" || state === "ready") {
      setState("idle");
    }
  }

  function startTimer() {
    startTime = performance.now();
    setState("running");
    rafId = requestAnimationFrame(tick);
  }

  function stopTimer() {
    const elapsed = Math.floor((performance.now() - startTime) / 10) * 10;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    displayEl.textContent = formatTime(elapsed);
    solves.push(elapsed);
    saveSolves();
    prependSolve(elapsed);
    renderStats();
    renderNewScramble();
    setState("stopped");
  }

  function isSpaceKey(event) {
    return event.code === "Space" || event.key === " ";
  }

  // Keyboard controls
  window.addEventListener("keydown", (event) => {
    if (isSpaceKey(event)) {
      event.preventDefault();
    }

    if (state === "running") {
      stopTimer();
      return;
    }

    if (event.repeat) return;

    if (state === "idle" && isSpaceKey(event)) {
      beginHold();
    }
  });

  window.addEventListener("keyup", (event) => {
    if (state === "stopped") {
      setState("idle");
      return;
    }

    if (!isSpaceKey(event)) return;

    if (state === "holding") {
      cancelHold();
    } else if (state === "ready") {
      startTimer();
    }
  });

  // Touch & pointer controls
  window.addEventListener("pointerdown", (event) => {
    // Only respond to primary mouse button, or any touch/pen input
    if (event.pointerType === "mouse" && event.button !== 0) return;

    if (state === "running") {
      event.preventDefault();
      activePointerId = event.pointerId;
      stopTimer();
      return;
    }

    // Ignore presses inside the solve history panel so users can scroll it
    if (!timerZoneEl.contains(event.target)) return;

    if (state === "idle" && activePointerId === null) {
      event.preventDefault();
      activePointerId = event.pointerId;
      beginHold();
    }
  });

  window.addEventListener("pointerup", (event) => {
    if (activePointerId !== event.pointerId) return;
    activePointerId = null;

    if (state === "stopped") {
      setState("idle");
      return;
    }

    if (state === "holding") {
      cancelHold();
    } else if (state === "ready") {
      startTimer();
    }
  });

  window.addEventListener("pointercancel", (event) => {
    if (activePointerId !== event.pointerId) return;
    if (state === "stopped") {
      activePointerId = null;
      setState("idle");
      return;
    }
    cancelHold();
  });

  // Prevent long-press context menu on touch devices inside timer zone
  timerZoneEl.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  // Reset hold state if the window loses focus mid-hold
  window.addEventListener("blur", () => {
    cancelHold();
  });

  // Keep multiple open tabs in sync if localStorage changes elsewhere
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    solves = loadSolves();
    renderAllSolves();
    renderStats();
    if (state === "idle") {
      displayEl.textContent =
        solves.length > 0 ? formatTime(solves[solves.length - 1]) : "0.00";
    }
  });

  scrambleRefreshEl.addEventListener("click", () => {
    if (state !== "idle") return;
    renderNewScramble();
    // Release focus so pressing Space immediately afterward starts the timer
    scrambleRefreshEl.blur();
  });

  // Initial hydrate from localStorage
  if (solves.length > 0) {
    displayEl.textContent = formatTime(solves[solves.length - 1]);
  }
  renderAllSolves();
  renderStats();
  renderNewScramble();
})();
