# MedStudy Dashboard

A lightweight study dashboard designed for medical professionals and trainees. It runs entirely in the browser with **no build step, dependencies, account, API key, or backend**.

## Features

- Pomodoro focus timer with editable focus and break lengths
- Daily focus goal and progress tracking
- Study checklist with completion and deletion
- Stopwatch with lap recording
- Basic kg/lb, cm/in, and °C/°F conversions
- Quick notes saved locally in the browser
- Shortcuts to commonly used learning resources
- Responsive layout for desktop and mobile

## Run locally

Download or clone this repository, then open `index.html` in a browser. That's it.

No GitHub Actions workflow or package installation is required.

## Data and privacy

Tasks, notes, and the daily goal are stored in the browser's `localStorage` on the device where the dashboard is used. They are not synced across devices. Clearing browser site data may erase them. Avoid entering patient-identifiable or confidential clinical information.

## Important

This is a personal productivity and study tool, not a medical reference or clinical decision-support system. Unit conversions are general-purpose and must be independently verified before clinical use. Follow current institutional policies and clinical guidelines.

## Customize

- Edit colors and layout in `styles.css`.
- Edit timer defaults and behavior in `app.js`.
- Edit resource links and page content in `index.html`.

## License

MIT — see [LICENSE](LICENSE).
