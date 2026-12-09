import { formatTime, getProgress, clampSeconds } from "./timer.js";

const $ = (id) => document.getElementById(id);
const els = {
  statusTitle: $("status-title"),
  statusPill: $("status-pill"),
  timerRing: $("timer-ring"),
  timerLabel: $("timer-label"),
  timeDisplay: $("time-display"),
  timerSubtitle: $("timer-subtitle"),
  sessionLength: $("session-length"),
  checkinLength: $("checkin-length"),
  start: $("start-button"),
  pause: $("pause-button"),
  reset: $("reset-button"),
  message: $("status-message"),
  checkinCard: $("checkin-card"),
  focused: $("focused-button"),
  snooze: $("snooze-button"),
};

const STORAGE_KEY = "study-pulse-completed-sessions-v1";
let state = {
  phase: "ready",
  sessionSeconds: Number(els.sessionLength.value) * 60,
  checkinSeconds: Number(els.checkinLength.value) * 60,
  elapsedSeconds: 0,
  endAt: null,
  nextCheckinAt: Number(els.checkinLength.value) * 60,
};
let intervalId = null;

function getElapsedNow() {
  if (state.phase === "running" && state.endAt !== null) {
    return clampSeconds((state.sessionSeconds * 1000 - (state.endAt - Date.now())) / 1000);
  }
  return state.elapsedSeconds;
}

function render() {
  const elapsed = Math.min(state.sessionSeconds, getElapsedNow());
  const remaining = Math.max(0, state.sessionSeconds - elapsed);
  els.timeDisplay.textContent = formatTime(remaining);
  els.timerRing.style.setProperty("--progress", getProgress(elapsed, state.sessionSeconds) + "%");

  const isRunning = state.phase === "running";
  els.start.disabled = isRunning || state.phase === "complete";
  els.start.textContent = state.phase === "paused" ? "Resume focus" : "Start focus";
  els.pause.disabled = !isRunning;
  els.sessionLength.disabled = isRunning || state.phase === "paused";
  els.checkinLength.disabled = isRunning || state.phase === "paused";
  els.statusPill.classList.toggle("is-running", isRunning);

  const labels = {
    ready: ["Ready when you are", "Not started", "FOCUS TIME", "A little progress is progress."],
    running: ["You're doing great", "In progress", "FOCUS TIME", "One step at a time."],
    paused: ["Take a moment", "Paused", "PAUSED", "Resume when you're ready."],
    complete: ["Session complete", "Completed", "ALL DONE", "Nice work. Take a proper break."],
  }[state.phase];
  els.statusTitle.textContent = labels[0];
  els.statusPill.textContent = labels[1];
  els.timerLabel.textContent = labels[2];
  els.timerSubtitle.textContent = labels[3];
}

function setMessage(message) {
  els.message.textContent = message;
}

function playAlert() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    oscillator.frequency.setValueAtTime(880, context.currentTime + 0.16);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.42);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.45);
    oscillator.addEventListener("ended", () => context.close().catch(() => {}), { once: true });
  } catch (error) {
    console.info("Audio reminder unavailable in this browser.", error);
  }
}

async function requestNotificationPermission() {
  if (!("Notification" in window) || Notification.permission !== "default") return;
  try {
    await Notification.requestPermission();
  } catch {
    // Notifications are optional; the in-page reminder still works.
  }
}

function notify(title, body) {
  if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
    try {
      new Notification(title, { body, tag: "study-pulse-reminder" });
    } catch {
      // The in-page reminder remains available if desktop notifications are blocked.
    }
  }
}

function startTicker() {
  stopTicker();
  intervalId = window.setInterval(tick, 250);
}

function stopTicker() {
  if (intervalId !== null) window.clearInterval(intervalId);
  intervalId = null;
}

function startSession() {
  if (state.phase === "complete") return;
  if (state.phase === "ready") {
    state.sessionSeconds = Number(els.sessionLength.value) * 60;
    state.checkinSeconds = Number(els.checkinLength.value) * 60;
    state.elapsedSeconds = 0;
    state.nextCheckinAt = state.checkinSeconds;
    els.checkinCard.hidden = true;
  }
  state.phase = "running";
  state.endAt = Date.now() + (state.sessionSeconds - state.elapsedSeconds) * 1000;
  startTicker();
  render();
  setMessage("Focus session running. Your reminders stay on this device.");
  requestNotificationPermission();
}

function pauseSession() {
  if (state.phase !== "running") return;
  state.elapsedSeconds = Math.min(state.sessionSeconds, getElapsedNow());
  state.phase = "paused";
  state.endAt = null;
  stopTicker();
  render();
  setMessage("Paused. Your progress is saved until you reset or finish this page session.");
}

function resetSession() {
  stopTicker();
  state.phase = "ready";
  state.sessionSeconds = Number(els.sessionLength.value) * 60;
  state.checkinSeconds = Number(els.checkinLength.value) * 60;
  state.elapsedSeconds = 0;
  state.endAt = null;
  state.nextCheckinAt = state.checkinSeconds;
  els.checkinCard.hidden = true;
  render();
  setMessage("Timer reset. Choose your timings, then start when you're ready.");
}

function finishSession() {
  stopTicker();
  state.elapsedSeconds = state.sessionSeconds;
  state.endAt = null;
  state.phase = "complete";
  els.checkinCard.hidden = true;
  const completed = Number(localStorage.getItem(STORAGE_KEY) || 0) + 1;
  localStorage.setItem(STORAGE_KEY, String(completed));
  playAlert();
  notify("Study session complete", "Nice work. Take a proper break before your next session.");
  render();
  setMessage("Session complete. You've completed " + completed + " " + (completed === 1 ? "session" : "sessions") + " on this browser.");
}

function showCheckin() {
  els.checkinCard.hidden = false;
  playAlert();
  notify("Study check-in", "Pause for a moment and check how your focus is going.");
  setMessage("A gentle check-in is ready below the timer.");
}

function acknowledgeCheckin() {
  const elapsed = getElapsedNow();
  state.nextCheckinAt = elapsed + state.checkinSeconds;
  els.checkinCard.hidden = true;
  setMessage("Check-in complete. Keep going at a comfortable pace.");
}

function snoozeCheckin() {
  state.nextCheckinAt = getElapsedNow() + 5 * 60;
  els.checkinCard.hidden = true;
  setMessage("Okay. We'll remind you again in 5 minutes.");
}

function tick() {
  if (state.phase !== "running") return;
  state.elapsedSeconds = Math.min(state.sessionSeconds, getElapsedNow());
  if (state.elapsedSeconds >= state.sessionSeconds) {
    finishSession();
    return;
  }
  if (state.elapsedSeconds >= state.nextCheckinAt && els.checkinCard.hidden) showCheckin();
  render();
}

els.start.addEventListener("click", startSession);
els.pause.addEventListener("click", pauseSession);
els.reset.addEventListener("click", resetSession);
els.focused.addEventListener("click", acknowledgeCheckin);
els.snooze.addEventListener("click", snoozeCheckin);
els.sessionLength.addEventListener("change", resetSession);
els.checkinLength.addEventListener("change", resetSession);

window.addEventListener("beforeunload", stopTicker);
render();
