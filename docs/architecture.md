# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. `GET` preserves member IDs in `members` and provides corresponding display names in `memberNames`. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep route components responsible for presentation and page-level loading, empty, success, and error states. Use the shared API client for relative `/api` requests; do not put business rules or persistence logic in React.
- Logic tier decision: Keep request handling in Express routes and validation/business behavior in explicit service functions. Return deliberate 4xx responses for invalid input and missing records; keep the API contract independent of Mongoose implementation details.
- Data tier decision: Enforce required fields, types, and defaults in Mongoose schemas. Use the shared database configuration and idempotent seed upserts; preserve unrelated records and reconcile seeded user/team membership when a fixture moves.
- Activity tracking approach: Validate `userId` and `teamId` before persistence, verify both referenced records exist, and reject invalid input with 4xx responses. Store references, activity type, and minutes; compute points and occurrence time in the service.
- Team management approach: Validate the required team name and mascot before creation, preserve submitted values, and maintain the members array using valid user references.
- Leaderboard approach: Aggregate activity points per team, sort by total points descending, and return `teamName`, `totalPoints`, and sequential 1-based ranks.
- Workout suggestions approach: Find the user by email, use their fitness goal and recent activity to choose matching workouts, and include a concise reason for the top suggestion. Return a deliberate 4xx when no user matches.

## Test plan

Baseline commands and results:

- Data tier: `npm run test:data --prefix octofit-tracker/backend` — **failed: 4 tests failed, 1 passed.** The user, team, activity, and workout schemas do not yet enforce required fields. The seed/idempotency test passed.
- API: `npm run test:api --prefix octofit-tracker/backend` — **failed: all 4 tests failed.** Activity and team creation return `501` instead of validating and creating records; the leaderboard is empty; workout suggestions do not match the requested user's goal or activity.
- Presentation: `npm test --prefix octofit-tracker/frontend` — **failed: all 15 tests failed.** Capability pages still show the implementation placeholder rather than fetching and rendering data or providing loading, empty, and accessible error states.
- Backend build: `npm run build --prefix octofit-tracker/backend` — **passed.** No TypeScript errors were reported.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — **passed.** TypeScript checking and the Vite production build completed.

When implementing, run the data tests first, then API tests, then frontend tests; rerun both builds after the related code changes. A data-test failure indicates a schema/default or seed contract regression; an API-test failure indicates validation, service, or response-shape behavior is incorrect; a frontend-test failure indicates the page does not meet its API-rendering or accessibility contract. A build failure indicates a compile-time/type or production-bundling problem.
