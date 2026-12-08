# ITUE301 Exam — SwiftParcel

MERN exam project for ITUE301 Set A, roll number **24DCS111**, batch **B**. The GitHub repository is `HetSagar/itue301-exam-24dcs111-cse2-b`.

## Prerequisites

- Node.js 24 LTS and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection URI
- Git and a code editor

## Project setup and run

1. Install dependencies from the repository root: `npm install`, `npm install --prefix backend`, and `npm install --prefix frontend`.
2. Copy `backend/.env.example` to `backend/.env`, then set `MONGO_URI`, a private `JWT_SECRET`, and `PORT` (defaults to `5001` on this Mac because port 5000 is occupied by AirPlay).
3. Copy `frontend/.env.example` to `frontend/.env`. Set `VITE_API_URL` to `http://127.0.0.1:5001/api/v1` for local development.
4. Start MongoDB, then seed the hubs with `npm run seed --prefix backend`.
5. Run both sides with `npm run dev` at the repository root. The API can also be started alone with `npm start --prefix backend`; the frontend alone with `npm run dev --prefix frontend`.
6. Build the production frontend with `npm run build`.

The API listens on port 5001 by default and Vite on port 5173. The seeded hubs include three cities, one initially marked unavailable. Registration always creates a customer account; an agent account must be assigned through the database for agent-only features.

## Task 2 — Agent panel bundle size

Measure with `npm run build --prefix frontend`. Keep the generated `dist/assets` output and enter measured JavaScript sizes below. To measure the “before” comparison, temporarily replace the lazy import in `src/App.jsx` with a static import, build, record the main JavaScript size, then restore the lazy import and build again.

| Build | Main JS bundle | AgentPanel chunk |
| --- | ---: | ---: |
| Before `React.lazy` | 421.15 kB (137.32 kB gzip) | Included in main bundle |
| After `React.lazy` | 411.84 kB (135.99 kB gzip) | 10.69 kB (3.56 kB gzip) |

Screenshots supplied for the final submission report:

- [Production build output](evidence/task2/build-output.png) shows the separate `AgentPanel` chunk and measured bundle sizes.
- [Browser Network panel with Slow 3G](evidence/task2/network-slow-3g.png) shows `/agent` opened with throttling enabled. This was captured against the Vite development server, so use the production build output above for the production chunk size evidence.

## Task 3 — Richardson Maturity Model

**Level 2 — HTTP verbs and resources.** The API exposes resource-oriented URLs and uses HTTP methods and status codes to communicate actions and outcomes. It does not advertise hypermedia controls that guide clients through available actions, so it does not meet Level 3.

## Task 5 — Hub cache timing

Capture the response time and `X-Cache` header for six requests to `GET /api/v1/hubs`. The first request after startup or invalidation should be a `MISS`; subsequent requests within the 60-second TTL should be `HIT`.

| Request | X-Cache | Time (ms) |
| --- | --- | ---: |
| 1 | MISS | 3.47 |
| 2 | MISS | 4.04 |
| 3 | MISS | 3.94 |
| 4 | HIT | 0.73 |
| 5 | HIT | 0.59 |
| 6 | HIT | 0.54 |
| Average MISS |  | 3.82 |
| Average HIT |  | 0.62 |

Interpretation: in this local sample, cached reads averaged about 6.2× lower latency than cold database reads; cold samples came from three fresh API processes, with the three hit samples taken consecutively from the final process.

## Task 5 — Scaling analysis

With three load-balanced instances, `node-cache` stores separate hub snapshots, so a hub toggle can leave other instances serving stale data until their cache expires. An in-process `EventEmitter` notifies only work handled by its own process, so a restart or another instance can lose or miss notification work. Stateless API instances need shared cache and durable background-work coordination. A shared Redis cache with invalidation/pub-sub and a message broker or durable queue can distribute updates and notifications across instances.

## Environment and security

Keep real `.env` files private; only `.env.example` files belong in version control. JWTs expire after one hour. Customer passwords are stored as bcrypt hashes and excluded from normal model results.

## API outline

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | Public | Create customer account |
| POST | `/api/v1/auth/login` | Public | Sign in and receive JWT |
| GET | `/api/v1/hubs` | Public | List cached hubs |
| PATCH | `/api/v1/hubs/:id` | Agent/admin | Toggle hub operation |
| POST | `/api/v1/parcels` | Customer | Book a parcel |
| GET | `/api/v1/parcels/my` | Customer | List signed-in customer’s parcels |
| GET | `/api/v1/parcels/agent` | Agent/admin | List the 100 most recent parcels for operations |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner | Cancel a booked parcel |
| PATCH | `/api/v1/parcels/:id/status` | Agent/admin | Advance parcel status |

The notification listener simulates a two-second SMS delay. Booking responds immediately; the request logger should record the 201 response before the notification completion log.

## Parcel tracking refinements

Customer parcel cards include a dated status timeline and can be searched by tracking ID or destination while retaining the status filter. Agents can search recent parcels by tracking ID, destination city, or origin hub, filter by status, inspect the same timeline, and advance eligible parcels. Status summary cards can be clicked to filter the agent queue. The API records each new status transition. For parcels created before status history was added, responses synthesize the known booking and current-status timestamps from the existing `createdAt` and `updatedAt` fields. On small screens, the navigation menu includes role-appropriate links and sign-out.
