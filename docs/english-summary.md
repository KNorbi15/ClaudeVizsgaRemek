# ReceptTár – English Summary

*ReceptTár means “recipe store”. Slogan: “A te receptjeid. A te konyhád. A te ötleteid.” (Your recipes. Your kitchen. Your ideas.)*

Vocational exam project (Software Developer and Tester), 2026 · Team of three

## 1. What is ReceptTár?

ReceptTár is a **responsive recipe-sharing web application**. Users can upload their own recipes,
search and filter recipes, save favourites, rate and comment on recipes, and turn the ingredients of
a recipe into a **shopping list** with one click.

**The problem it solves:** recipes are usually scattered across notebooks, screenshots and social
media. ReceptTár keeps them in one searchable place and also helps with the tasks before cooking:
it recalculates ingredient amounts for a different number of servings, and it creates a shopping
list that can be ticked off with one hand on a phone in the shop.

**Target users:** young people and families who cook at home, on both phones and computers.

## 2. Main features

| Feature | Description |
|---|---|
| User accounts | registration, login, logout, profile, password change |
| Recipes | create, read, update and delete (CRUD), with ingredients, steps, category, time and difficulty |
| Search and filters | full-text search, filter by category, difficulty and cooking time, sorting, pagination |
| Favourites | save recipes and see them on a separate page |
| Ratings and comments | one review per user and recipe: 1–5 stars (not for your own recipe) and/or a comment |
| "What's in my fridge?" | choose the ingredients you have; the app shows the best-matching recipes and what is missing |
| Portion calculator | change the number of servings and all quantities are recalculated |
| Shopping lists | add a recipe's ingredients to a list, merge same items, tick off, add your own items |
| Admin | delete any recipe or comment (moderation), manage categories, disable users |

There are three roles: **guest**, **registered user** and **administrator**.

## 3. Technology

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, vanilla JavaScript (ES modules, no framework, no build step) |
| Backend | Node.js 22, Express 5, REST API with JSON responses |
| Database | MySQL / MariaDB (XAMPP), 8 tables and 9 foreign keys, mysql2 driver |
| Security | bcrypt, HttpOnly and SameSite=Strict session cookie, helmet, rate limiting, express-validator |
| Testing | Jest, Supertest, Playwright |
| Version control | Git and GitHub, pull requests |

**Architecture:** the backend follows the structure we learned at school: each topic (recipes, categories,
favourites, shopping lists …) has its own Express **router file** with the endpoints, and a **validation file**
with the express-validator rules. Small middlewares check the login, the role, and whether the requested
recipe exists (404 if not). Every SQL query is parameterised, which prevents SQL injection.

## 4. Mobile and desktop

The same web client works on phones and desktops. On screens narrower than 720 px the layout changes:
a **bottom navigation bar** appears (Home, Recipes, Fridge, List, Profile), buttons are at least
44 px high so they are easy to tap, and the content is shown in one column. On desktop there is a top
navigation bar and a multi-column card grid built with CSS Grid. We tested every page from 360 px
to 1920 px wide.

## 5. Testing

- **172 automated tests, all passing:** 28 unit tests and 144 database/API tests (including 15 targeted
  security tests: SQL injection, XSS, CSRF, permission checks, oversized requests).
- **Code coverage:** about 98% (97.8%) of backend lines.
- **Browser tests:** all 12 pages on desktop and mobile with no JavaScript errors and no horizontal
  scrolling, plus a 12-step end-to-end user journey on a mobile screen.
- Tests run on a separate test database, so development data is never changed.
- We kept a **bug list**: 8 real bugs found during development and testing, all fixed.

## 6. Presentation script (about 3–4 minutes)

> **Opening.** Good morning. We are [names], and our exam project is ReceptTár, a responsive
> recipe-sharing web application.
>
> **Problem.** Many people keep their recipes in notebooks, screenshots or social media posts, so it
> is hard to find them, and before cooking you still have to calculate the amounts and write a
> shopping list. ReceptTár solves this.
>
> **Demo.** On the home page you can search or choose a category. On a recipe page you can change the
> number of servings, and the quantities are recalculated automatically. With one click, the
> ingredients go onto a shopping list, which you can tick off on your phone in the shop.
> The "What's in my fridge?" page shows which recipes you can cook from the ingredients you already
> have, and what is still missing. Logged-in users can upload recipes, save favourites, rate and
> comment. Administrators can moderate content and disable users.
>
> **Technology.** The frontend is HTML, CSS and plain JavaScript. The backend is a REST API built with
> Node.js and Express, and the data is stored in a MySQL database with eleven tables.
>
> **Security and testing.** Passwords are hashed with bcrypt, all SQL queries are parameterised, and
> user input is validated on the server. We wrote 172 automated tests with Jest and Supertest, and
> all of them pass.
>
> **Teamwork.** [Name] was responsible for the frontend, [name] for the backend, and [name] for the
> database, testing and documentation. We used GitHub and pull requests to work together.
>
> **Closing.** Thank you for your attention. We are happy to answer your questions.

## 7. Practice questions and sample answers

**1. What does your application do?**
ReceptTár is a website where people can share and find recipes. It can also calculate ingredient
amounts for a different number of servings and create a shopping list from a recipe.

**2. Can I use it on my phone?**
Yes. The website is responsive, so it adapts to the screen size. On a phone there is a navigation
bar at the bottom of the screen, and the buttons are big enough to tap easily.

**3. How can I find a recipe if I only have a few ingredients at home?**
Open the "What's in my fridge?" page and select the ingredients you have. The app lists the recipes
that use most of them and shows which ingredients are still missing.

**4. Is my password safe?**
Yes. We never store the password itself, only a bcrypt hash of it. Even we cannot see your password.

**5. What happens if I forget to log out on a shared computer?**
Your session expires automatically after seven days, and if you change your password, you are logged
out on all other devices.

**6. Can someone else edit my recipe?**
No. The server checks every request: only the author or an administrator can edit or delete a recipe.

**7. What would you add in the future?**
Image upload for recipes, a weekly meal planner, a password reset by email, and an offline shopping
list as a mobile app.

**8. How did you test the application?**
We wrote unit tests and API tests with Jest and Supertest, which run on a separate test database.
We also tested every page in a browser on desktop and mobile screen sizes.

## Useful vocabulary

| English | Magyar |
|---|---|
| responsive | reszponzív, a képernyőmérethez igazodó |
| recipe / ingredient / serving | recept / hozzávaló, alapanyag / adag |
| shopping list | bevásárlólista |
| to tick off | kipipálni |
| to rate / rating | értékelni / értékelés |
| favourites | kedvencek |
| to log in / log out / sign up | belépni / kilépni / regisztrálni |
| database / table / foreign key | adatbázis / tábla / idegen kulcs |
| endpoint / request / response | végpont / kérés / válasz |
| hash | hash (egyirányú titkosítás) |
| unit test / integration test | egységteszt / integrációs teszt |
| bug / to fix a bug | hiba / hibát javítani |
| pull request | pull request (változtatás beolvasztási kérelme) |
