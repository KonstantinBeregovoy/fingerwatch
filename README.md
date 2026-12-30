# Trace Lab

An interactive demo of how websites can recognize you without cookies.

## Structure

- `web/`: the demo site (React, TypeScript, Vite).
- `worker/`: the API of the demo site (Cloudflare Worker, TypeScript).

## Requirements

- Node.js 26 (26.15.1 or newer)
- npm

## Commands

Run from the repository root.

| Command              | What it does                             |
| -------------------- | ---------------------------------------- |
| `npm install`        | Install dependencies for all workspaces  |
| `npm run dev`        | Start the demo site locally, port 5183   |
| `npm run dev:worker` | Start the API locally, port 5184         |
| `npm run lint`       | Run ESLint and check Prettier formatting |
| `npm run format`     | Format the code with Prettier            |
| `npm test`           | Run unit tests (Vitest)                  |
| `npm run build`      | Type-check and build for production      |

The Network, Supercookies, Behavior and Check all tabs need both `npm run dev` and `npm run dev:worker`. Run `npm run build` once before the first `npm run dev:worker`: the Worker also serves the built site. Locally the API sees a local IP address, and the country, ASN and TLS data come from Wrangler, not from the browser's request. The Behavior tab uses a local D1 database in `worker/.wrangler`. To delete its old records by hand, open `http://localhost:5184/cdn-cgi/handler/scheduled`.

## Deploy

Cloudflare Workers Builds deploys the site and the API after every merge into `main`. The linter, the tests and the build run first: if one of them fails, the live site stays as it is.

Every other branch gets a preview without the database, so the Behavior check cannot finish there.

Database migrations are not applied automatically. Run them by hand from `worker/` before the merge: `npx wrangler d1 migrations apply trace-lab --remote`.

## License

[MIT](LICENSE)
