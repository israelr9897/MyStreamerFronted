# My Streamer Frontend

Hebrew, right-to-left landing page for browsing live channels. The Vite app gets categories, channel metadata, and playback URLs from the sibling NestJS API.

## Local development

Requires Node.js 20.19 or newer.

```powershell
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`). In development, four sample streams appear if the API is offline. For real stream metadata, run the NestJS backend and allow the frontend origin through CORS.

## Configuration

Set `VITE_API_BASE_URL` in `.env` to the NestJS server origin, for example `http://localhost:3001`. Vite embeds `VITE_` variables in browser code. Never put credentials, playback tokens, or other secrets in frontend environment variables.

## API use

- `GET /api/streams` returns categories and channel metadata.
- The category controls display channels within the selected category; search filters the displayed channels.
- Selecting a stream calls `GET /api/streams/:id` to load its playback URL.
- HLS playback uses native browser support where available, otherwise `hls.js`.

## Project files

- `index.html` is the RTL page shell and UI mount points.
- `src/main.js` handles API integration, category/search filtering, demo data, and playback.
- `src/styles.css` contains the responsive layout, player, and overlays.
- `.env.example` is a public API URL template and is safe to commit.
- `.gitignore` excludes local env files, dependencies, and build output.
- `AGENTS.md` documents the project structure and maintenance rules.

Useful commands: `npm.cmd run format`, `npm.cmd run format:check`, and `npm.cmd run build`.
