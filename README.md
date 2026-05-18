# VeraDemo - Blab-a-Gag (Express-JS)

### Notice

This project is intentionally vulnerable! It contains known vulnerabilities and security errors in its code and is meant as an example project for software security scanning tools such as Veracode. Please do not report vulnerabilities in this project; the odds are they’re there on purpose :) .

## About

Blab-a-Gag is a fairly simple forum type application which allows:

- Users can post a one-liner joke.
- Users can follow the jokes of other users or not (listen or ignore).
- Users can comment on other users messages (heckle).

### URLs

- `/feed` shows the jokes/heckles that are relevant to the current user.
- `/blabbers` shows a list of all other users and allows the current user to listen or ignore.
- `/profile` allows the current user to modify their profile.
- `/login` allows you to log in to your account
- `/register` allows you to create a new user account
- `/tools` shows a tools page that shows a fortune or lets you ping a host.
- `/reset` allows the user to reset the database

## Run Docker image

If you don't already have Docker this is a prerequisite.  Make sure your Docker engine is up to date.  To check, run:

	docker compose version

The version should be >= 2.22.

(NOTE: Currently only local development is supported - there are no images to download from Docker Hub)

### Download Docker

Visit [docker desktop](https://www.docker.com/products/docker-desktop/) and download your compatible version.  Follow installation instructions.  Open the Docker app. 

To run the container, clone the respository and in the project folder run this:

    docker compose up -d

For development, comment out the last line of the `Dockerfile` and then uncomment the `CMD ["npm","run","devStart"]` line.
Then run:

    docker compose up -d
    docker compose watch

Navigate to [http://localhost:8000](http://localhost:8000).

Then register as a new user and add some feeds.

## Run locally

You can run a local/debug version of the app, while still using the MySQL database Docker container.  (See above for installing Docker)

To run the program locally:
    Change the ``.env`` file to say ``MYSQL_HOST = 'localhost'``
Then:

    npm install
    docker compose create database
    docker compose start database
    node app.js

Or if you are developing, swap `node app.js` for `npm run devStart`

Navigate to: [http://localhost:8000](http://localhost:8000).

Then register as a new user and add some feeds.

## Exploitation Demos

See the [DEMO_NOTES](DEMO_NOTES.md) file for information on using this application with the various Veracode scan types.

Also see the `docs` folder for in-depth explanations of the various exploits exposed in this application.


## Technologies Used

- NodeJS (v20.14.0)
- ExpressJS (4.19.2)
- MariaDB (10.6.2)



## Branch: prod

Production branch — released, scanned, policy-compliant baseline. The intentional vulnerabilities present on `main` have been remediated here:

- All `db.query()` calls use parameterized placeholders (no string concatenation).
- Password hashing migrated from MD5 to SHA-256.
- `process.exec()` in `toolsController` replaced with `execFile` + an allowlist of fortune-file names.
- The `safe-eval` package removed; the user-cookie path now uses `JSON.parse`.
- Hardcoded SMTP credentials, session secret, and other config now read from environment variables (see `.env.example`).
- Vulnerable transitive deps bumped: axios 0.18 → 1.7, lodash 4.17.15 → 4.17.21, multer 1.x → 2.x, doc-path 2.1.1 → 4.1.1, validator 13.5.2 → 13.12. `swig` (unused) removed.

This branch is the steady-state baseline scanned against the `verademo-javascript-prod` Veracode app profile under the strict policy.

## Branch: integration

Staging branch — `dev` merges here for QA before promotion to `prod`. Some findings persist here that would block under the prod policy but pass under the looser integration policy:

- `lodash` re-pinned to `4.17.20` (prototype pollution — CVE-2020-8203).
- `axios` re-pinned to `0.21.0` (SSRF — CVE-2020-28168).
- One unparameterized `SELECT` re-introduced in `processRegister` (`username` concatenated into the query string).
- One `{{{realName}}}` triple-stash render added to `views/profile.hbs` (HTML output without escaping).

Scanned against the `verademo-javascript-integration` Veracode app profile under a medium policy.

## Branch: dev

Active development branch — expect findings, that is the point. New vulnerable code paths land here and are caught by the Veracode scan before they can promote to `integration`:

- `src-app/controllers/adminController.js` — `/admin/user?id=...` concatenates `req.query.id` into a `SELECT` (CWE-89). No auth gating. `/admin/login` verifies against a hardcoded MD5 hash (CWE-327).
- `src-app/controllers/utilController.js` — `/ping?host=...` shells out via `child_process.exec("ping -c1 " + host)` (CWE-78).
- `src-app/config.js` — hardcoded `STRIPE_KEY`, `JWT_SECRET`, and `ADMIN_PASSWORD_MD5` (CWE-798).
- `package.json` — adds `marked@0.3.6` (CVE-2017-1000427 XSS) and `event-stream@3.3.4` (the famously compromised supply-chain package).

Scanned against the `verademo-javascript-dev` Veracode app profile under a lenient policy. Bugs imported to Azure Boards are tagged `veracode-policy;dev`.
