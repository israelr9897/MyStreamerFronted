# Project Guide

## Purpose

This repository contains the browser frontend for a Hebrew, right-to-left streaming landing page. The NestJS backend lives in a separate sibling project; do not put backend credentials or server code in this repository.

## Structure

- `index.html` is the Vite entry page. It contains the RTL document shell, navigation, page heading, filters/search controls, stream list mount point, and footer.
- `src/main.js` loads stream metadata from the NestJS API, builds stream cards, groups them by category, filters by category and search text, and starts HLS playback when a card's play button is clicked.
- `src/styles.css` contains the dark responsive visual design, including desktop and mobile layouts, player overlays, and error messaging.
- `.env.example` documents the public API base URL setting for local development.
- `.gitignore` excludes local environment files, installed dependencies, build output, logs, and common OS files.
- `README.md` documents setup, scripts, environment configuration, and the API contract.

## Runtime flow

1. Vite serves `index.html` at `http://localhost:5173` and imports `src/main.js` and `src/styles.css`.
2. `src/main.js` reads `VITE_API_BASE_URL` (defaults to `http://localhost:3001`) and requests `/api/streams`.
3. The response is expected to contain `categories` and `items`; the UI creates the category controls and stream cards from these values.
4. Selecting a stream requests `/api/streams/:id`, then uses `hls.js` where Media Source Extensions are available or the browser's native HLS support otherwise.
5. When the NestJS API is offline in development, four clearly identified sample cards render locally; production displays an API error state.

## Commands

- `npm.cmd install` installs Vite and hls.js.
- `npm.cmd run dev` starts the local development server on `localhost:5173`.
- `npm.cmd run build` creates the production bundle in `dist/`.
- `npm.cmd run preview` serves the production bundle locally.
- `npm.cmd run format` formats the HTML, JavaScript, CSS, and Markdown sources.
- `npm.cmd run format:check` checks formatting without changing files.

## Configuration and security

- Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the NestJS server origin.
- Every `VITE_` value is public and compiled into browser code. Never place credentials, private tokens, or signing keys in frontend environment variables.
- Keep `.env` ignored by Git. Commit `.env.example` only with non-sensitive placeholders.
- Render API text with `textContent`; avoid inserting API-provided text into HTML strings.
- Validate image, playback, and outbound watch URLs as HTTP(S) before using them.
- Outbound links opened in a new tab must use `rel="noopener noreferrer"`.
- The API and media host must configure CORS for the frontend origin.

## Maintenance

- Keep all visible user text in Hebrew and preserve `lang="he"` and `dir="rtl"`.
- Keep stream metadata in the NestJS API rather than duplicating editable stream lists in the frontend.
- When changing the API contract, update `README.md` and keep the UI's loading, empty, and error states readable.
