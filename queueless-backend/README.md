# QueueLess Backend

Node.js + Express + MongoDB API for the QueueLess virtual queue platform.

## Setup

```bash
cd queueless-backend
npm install
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, Google OAuth, Cloudinary, SMTP creds
npm run dev             # nodemon, http://localhost:5000
```

Optional: seed demo data (a clinic business, owner, customer)
```bash
npm run seed
```

## Project structure

```
src/
  config/        # db, cloudinary, passport (Google OAuth + JWT strategy)
  models/        # User, Business, Branch, Service, Queue, Token, Review
  controllers/   # request handlers, grouped by resource
  routes/        # Express routers, wired with validation
  middleware/    # auth (protect/authorize), validate, error handling, asyncHandler
  services/      # domain logic: queue position/ETA math, analytics aggregation
  utils/         # ApiError, ApiResponse, JWT helpers, pagination, email, seed script
  app.js         # Express app (security middleware, routes, error handlers)
  server.js      # HTTP server + Socket.IO + DB bootstrap
```

## Auth

- **JWT**: `POST /api/auth/register`, `POST /api/auth/login` — token returned in body and set as an httpOnly cookie.
- **Google OAuth**: `GET /api/auth/google` starts the flow; `GET /api/auth/google/callback` redirects to `${CLIENT_URL}/auth/callback?token=...` on success. Your Next.js app should read that token from the URL and store it (cookie is also set automatically).
- Protected routes accept either the `Authorization: Bearer <token>` header or the `token` cookie.

## Real-time updates

Socket.IO is mounted on the same HTTP server. Clients join a room per queue:
```js
socket.emit('queue:subscribe', queueId);
socket.on('queue:update', (queue) => { /* current token, status */ });
socket.on('token:update', (token) => { /* a specific token changed status */ });
```
Emitted automatically whenever a queue starts/pauses/closes, or a token is joined/cancelled/advanced/skipped/completed — this is what powers the live queue dashboard without polling.

## API reference

All routes are prefixed with `/api`.

### Auth
| Method | Route | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /auth/me | Private |
| POST | /auth/logout | Private |
| GET | /auth/google | Public |
| GET | /auth/google/callback | Public |

### Businesses
| Method | Route | Access |
|---|---|---|
| GET | /businesses?category=&city=&minRating=&search=&page=&limit=&sort= | Public |
| GET | /businesses/mine | Private (owner) |
| POST | /businesses | Private (becomes owner) |
| GET | /businesses/:id | Public |
| PATCH | /businesses/:id | Private (owner) |
| DELETE | /businesses/:id | Private (owner) |

### Branches & Services (nested under business, plus direct routes)
| Method | Route | Access |
|---|---|---|
| GET/POST | /businesses/:businessId/branches | Public / Private (owner) |
| GET, PATCH, DELETE | /branches/:id | Public / Private (owner) |
| GET | /branches/:branchId/analytics | Private (owner) |
| GET/POST | /businesses/:businessId/services | Public / Private (owner) |
| PATCH, DELETE | /services/:id | Private (owner) |

### Queues (owner-controlled)
| Method | Route | Access |
|---|---|---|
| POST | /queues/start `{branchId, serviceId}` | Private (owner) |
| GET | /queues/:id | Public (live status + waiting list) |
| PATCH | /queues/:id/pause | Private (owner) |
| PATCH | /queues/:id/close | Private (owner) |
| PATCH | /queues/:queueId/next | Private (owner) — completes current serving token, calls next |
| PATCH | /queues/:queueId/skip | Private (owner) |
| PATCH | /queues/:queueId/complete | Private (owner) |

### Tokens (user-facing)
| Method | Route | Access |
|---|---|---|
| POST | /tokens/join `{branchId, serviceId}` | Private (user) |
| GET | /tokens/:id/status | Private (token owner) — live position + ETA |
| PATCH | /tokens/:id/cancel | Private (token owner) |
| GET | /tokens/history?page=&limit= | Private (user) |

### Reviews
| Method | Route | Access |
|---|---|---|
| GET/POST | /businesses/:businessId/reviews | Public / Private (user) |
| PATCH, DELETE | /reviews/:id | Private (review owner) |

## Notes

- Wait time / queue position math lives in `src/services/queueService.js` — `peopleAhead = count of waiting tokens with a lower tokenNumber`, `ETA = peopleAhead * service.avgServiceTime`.
- Business dashboard analytics (`src/services/analyticsService.js`) compute today's completed/skipped/cancelled counts and real average service time from `calledAt`→`completedAt` deltas — not estimates.
- Mongoose-level validation, duplicate-key, cast, and JWT errors are normalized into consistent JSON error responses by `errorMiddleware.js`.
- All list endpoints support `page`, `limit`, and `sort` (comma-separated, prefix `-` for descending, e.g. `sort=-createdAt,name`).
- Deploy to Render using the included `render.yaml` — set the secret env vars in the Render dashboard (they're marked `sync: false`).

## Next steps

This is the backend slice. The Next.js frontend (dashboards, dark mode, queue tracker UI) is the next phase — say the word when you're ready and I'll scaffold that against these exact endpoints.
