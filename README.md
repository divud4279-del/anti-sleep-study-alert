# Study Pulse — Anti-Sleep Study Alert (Prototype)

A small, privacy-friendly study companion built as an early-stage engineering student project. Study Pulse combines a focus timer with configurable check-in reminders so students can pause, reset their attention, and take breaks at sensible intervals.

> **Honest scope:** This is a timer and reminder prototype. It does not detect sleep, measure alertness, monitor eye movements, or diagnose fatigue. It does not use a camera or microphone.

## Features

- Focus sessions of 25, 35, 45, 50, or 60 minutes.
- Optional check-ins every 5, 10, 15, or 20 minutes.
- A five-minute reminder snooze.
- Pause, resume, and reset controls.
- Optional browser notifications when permission is granted.
- A short sound alert using the browser's Web Audio API.
- Completed-session count stored locally in the browser.
- Responsive layout and reduced-motion support.
- No framework, external API, account, or build step required.

## Run locally

### Option 1: Open the page

Open `index.html` in a modern browser. The timer works without a server. Browser notifications may require `localhost` or HTTPS depending on the browser.

### Option 2: Use a local development server

With Python installed, run this command from the project folder:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Run tests

Node.js 18 or newer is required for the built-in test runner:

```bash
npm test
```

No third-party packages are required.

## Privacy

The application stores only the completed-session count in browser `localStorage`. It does not send data to a server. Sound and desktop notifications are optional browser features. The user can revoke notification permission in browser settings and clear local site data at any time.

## Project status

**Status:** Early prototype (v0.1.0)

This repository is a learning project. Features, accessibility, and browser behavior should be tested and improved before relying on it for important routines.

## Roadmap ideas

- Add a configurable short-break timer.
- Add keyboard shortcuts and more accessibility testing.
- Add a daily session summary with a clear local-data reset control.
- Write end-to-end browser tests.
- Gather feedback from students before adding more features.

## Contributing

Contributions, bug reports, and beginner-friendly suggestions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

Released under the MIT License. See [LICENSE](LICENSE).
