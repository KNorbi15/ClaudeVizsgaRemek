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
Keep it at the team's school level: the reference is `/mnt/project-files/suli/backend/penz` (plain Express router
module + express-validator `validation.js` + `findItem`-style middleware). Avoid extra layers and abstractions.
- `src/config.js` – reads environment variables, nothing else reads `process.env`
- `src/db.js` – mysql2 pool, `ping`, `checkDatabase`
- `src/routes/*.js` – one Express router per topic; each endpoint is an inline `async (req, res)` handler with parameterized SQL
- `src/validation/*.js` – express-validator rule arrays that end with `middleware/validate.js` (400 on error); handlers read `req.body` / `req.params`, and convert `req.query` values with `Number()` (Express 5 does not let sanitizers change `req.query`)
- `src/middleware/` – `felhasznalo.js` (sets `req.user`), `jogosultsag.js` (`csakBejelentkezve`, `csakAdmin`, `modosithatja`), `validate.js`, `korlat.js` (rate limit), `hibakezelo.js` (404 + error handler)
- `src/receptAdatok.js` – shared recipe SELECT/formatting and the `keresRecept` middleware; `src/segedek.js` – `hiba()`, paging, portion helpers, tokens
- Identifiers and comments in Hungarian, API field names stay as the frontend expects (camelCase English)
- CSRF protection is the `SameSite=Strict` session cookie (no CSRF token)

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
- Keep the code simple enough that the students can explain every line; one router file per topic.
- Use async/await.
- Use parameterized SQL queries.
- Validate all user input.
- Never store passwords in plain text.
- Never expose secrets or database credentials.
- Implement authorization on the server.
- Handle errors consistently (`return hiba(res, status, code, message)`; unexpected errors go to `hibakezelo`).
- Add comments only where they improve understanding.
- Avoid unnecessary dependencies.

## Frontend rules
- Every visible text (labels, messages, errors, titles) is Hungarian. The site name is ReceptTár.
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
