# QueueLess Frontend

Next.js 15 (App Router) + TypeScript + Tailwind CSS + ShadCN-style components, wired against the
[QueueLess backend](../queueless-backend).

## Setup

```bash
cd queueless-frontend
npm install
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL / NEXT_PUBLIC_SOCKET_URL at your backend
npm run dev                   # http://localhost:3000
```

Requires the backend running (default `http://localhost:5000`) for any data to load.

## Design system

- **Dark mode by default**, light mode toggle in the navbar, persisted to `localStorage` (`ql_theme`) and applied
  before paint via an inline script (`components/theme-script.tsx`) — no flash of the wrong theme.
- Palette, radii, and fonts are defined as CSS variables in `app/globals.css` under `.dark` / `.light` and mapped
  into Tailwind v4 via `@theme inline`. Change a value once, it propagates everywhere (`bg-accent`, `text-text-muted`, etc.)
- **Signature element**: the `TokenBoard` component (`components/token-board.tsx`) — a departure-board-style
  readout pairing "now serving" against "your token" in tabular-numeral mono type, used on the landing page hero
  and the live queue tracker. It's the one visual idea the whole product hangs off.
- Fonts currently fall back to system font stacks (`--font-display`, `--font-sans`, `--font-mono` in `globals.css`)
  because this build sandbox has no network access to Google Fonts. If your deployment has network access, swap
  in `next/font/google` (e.g. Plus Jakarta Sans for display, Inter for body, JetBrains Mono for token numbers) in
  `app/layout.tsx` for the fuller intended look — the CSS variables are already wired for it.

## Structure

```
app/
  page.tsx                        landing page
  login/, register/                auth forms + Google OAuth button
  auth/callback/                   handles the Google OAuth redirect, stores JWT
  businesses/                      search/filter businesses
  businesses/[id]/                 business detail — pick branch+service, join queue, reviews
  dashboard/                       customer's active tokens ("My queues")
  queue/[tokenId]/                 live queue tracker (Socket.IO) — position, ETA, cancel, rate
  history/                         paginated past-token table
  owner/                           list of owned businesses, create business
  owner/businesses/[id]/           manage branches + services (tabs)
  owner/branches/[id]/             live queue control: start/pause/close, call next/skip/complete, analytics
components/
  ui/                              button, card, badge, input, select, dialog, tabs, table, progress, avatar…
  token-board.tsx                  signature live token readout
  business-card.tsx, stat-card.tsx, empty-state.tsx, navbar.tsx, theme-toggle.tsx
hooks/
  use-auth.ts                      login/register/logout, session bootstrap
  use-queue-socket.ts               subscribes to a queue's Socket.IO room, cleans up on unmount
lib/
  api.ts                           typed Axios client, one function per backend endpoint
  socket.ts                        Socket.IO client singleton
  types.ts                         TypeScript types mirroring the backend Mongoose models
  constants.ts, utils.ts
store/
  auth-store.ts                    Zustand store, persisted (user, JWT)
```

## Real-time queue updates

`hooks/use-queue-socket.ts` joins the `queue:{id}` Socket.IO room and listens for `queue:update` /
`token:update` events emitted by the backend whenever a queue starts/pauses/closes or a token changes status.
Both the customer's queue tracker and the owner's branch control page use it — no polling.

## Auth flow

- Email/password: `POST /auth/register` or `/auth/login` → JWT stored in `localStorage` (`ql_token`) and an
  httpOnly cookie set by the backend. Axios attaches the token as a Bearer header on every request.
- Google: the "Continue with Google" button links straight to `GET {API_URL}/auth/google`. The backend redirects
  back to `/auth/callback?token=...` on success; that page stores the token and fetches `/auth/me`.

## Roles

- `user` — browse, join queues, track status, cancel, view history, rate.
- `business_owner` — everything a user can do, plus `/owner/*`: create businesses, manage branches/services,
  run the live queue (call next / skip / complete / pause / close), see analytics.
- Registering with "I run a business" sets the role at signup; creating a business also auto-promotes a `user`
  to `business_owner` server-side.

## Build

```bash
npm run build   # verified clean — no type errors, no lint errors, all 12 routes compile
npm run start
```

## Deploy (Vercel)

Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SOCKET_URL` as environment variables in the Vercel project pointing
at your deployed Render backend, then deploy as a standard Next.js app — no other config needed.
