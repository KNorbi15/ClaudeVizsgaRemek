# ReceptTár - Project Instructions

## Project
ReceptTár is a responsive recipe-sharing web application
developed as a three-person vocational school graduation project
(Hungarian "Szoftverfejlesztő és -tesztelő" vizsgaremek).

The exam requirements are summarized in `docs/requirements.md`
(section "Vizsgakövetelmények"). Every feature must serve those requirements.

## Technology stack
- Frontend: HTML5, CSS3, Vanilla JavaScript (no React or other framework)
- Backend: Node.js (22+), Express.js 5
- Database: MySQL
- Database driver: mysql2/promise
- Authentication: bcrypt + secure authentication mechanism
- Validation: express-validator
- API: REST API with JSON responses
- Testing: Jest + Supertest
- Version control: Git + GitHub

## Repository layout
- `backend/` – Express server (`src/`), tests (`tests/`), `package.json`
- `frontend/` – static HTML/CSS/JS, served by the backend from `/`
- `database/` – `schema.sql`, `seed.sql`, `queries.sql`, dump, ER diagram. Keep SQL compatible with MariaDB 10.4 (XAMPP) and MySQL 8; after schema changes regenerate the dump and diagram.
- `docs/` – Hungarian documentation, one explanation file per stage

## Backend architecture
- `src/config` – reads environment variables, nothing else reads `process.env`
- `src/routes` – URL → controller mapping only
- `src/controllers` – HTTP layer: read request, call service, send response
- `src/services` – business logic
- `src/models` – SQL queries (parameterized only)
- `src/validators` – express-validator rules per module; `middleware/validate.js` puts clean data into `req.validated`
- `src/middleware` – auth (`currentUser` sets `req.user`, `requireAuth`, `requireRole`), validation, error handling
- `src/utils` – small shared helpers (e.g. `AppError`, response helpers)

Response format (always JSON):
- success: `{ "success": true, "data": ... }`
- error: `{ "success": false, "error": { "code": "...", "message": "..." } }`

## Main features
- User registration and login
- User profiles
- Recipe CRUD operations
- Recipe categories
- Ingredient management
- Recipe search and filtering
- Favorites
- Comments
- Ratings
- Shopping lists
- Admin role and moderation

## Coding rules
- Use clean, readable and maintainable code.
- Use modular architecture.
- Keep controllers, services, routes and database logic separate.
- Use async/await.
- Use parameterized SQL queries.
- Validate all user input.
- Never store passwords in plain text.
- Never expose secrets or database credentials.
- Implement authorization on the server.
- Handle errors consistently (throw `AppError`, the error middleware answers).
- Add comments only where they improve understanding.
- Avoid unnecessary dependencies.

## Frontend rules
- Responsive desktop and mobile layout.
- Semantic HTML.
- Accessible forms and buttons.
- Reusable CSS components.
- Vanilla JavaScript only.
- Communicate with the backend through the REST API.

## Development rules
- Never overwrite existing files without inspecting them.
- Never delete project data without asking.
- Explain important changes.
- Run relevant tests after changes (`cd backend && npm test`; database/API tests: `npm run test:db`, which uses the separate `recipehub_test` database; everything with coverage: `npm run test:coverage`). Record only test results that actually ran (`docs/08-teszteles.md`, `docs/teszteredmenyek/`).
- Do not claim a feature is complete unless it has been tested.
- Do not skip unfinished requirements.
- Keep documentation updated.
- `.env` is never committed; keep `.env.example` up to date instead.

## Important
This is an educational project.
The students must understand every important part of the code.
Explain architecture, database relationships and API behavior
in beginner-friendly Hungarian when requested.
Each stage gets a Hungarian explanation file in `docs/` (e.g. `docs/01-projektstruktura.md`).
