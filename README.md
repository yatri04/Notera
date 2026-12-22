# Notera

Notera is a study planner for interviews, college, GATE and Classes 10–12. Choose a topic, set a focus timer and pick a review date. The topic lists are examples. Lessons and question banks have not been added.

## Running on Windows

Use Java 21 and PostgreSQL 16 with their bin directories on PATH. Maven 3.9 is required to build from source. The packaged release includes a built JAR.

Open **Start-Notera.cmd**. The launcher starts a private development database on port 55437 and the website at http://127.0.0.1:8087/. The first start takes longer while PostgreSQL prepares the database. Press Enter in the launcher to stop both processes. Keep the ignored `.local` directory to retain student accounts and progress. It contains a local development password. Never commit or share it.

To configure custom tool locations, set JAVA_HOME and PG_BIN. To rebuild after edits run `.\start-notera.ps1 -Rebuild` in PowerShell. If local PowerShell script execution is restricted, use the manual startup below.

## Manual startup with a separate PostgreSQL database

Create an empty database with an application role that can create the table in its own schema. Set DB_URL to its JDBC URL such as `jdbc:postgresql://127.0.0.1:5432/notera`. Set DB_USER and DB_PASSWORD through the environment. The schema is created on first startup.

```sh
mvn test
mvn package
java -jar target/notera-1.0.0.jar
```

Open http://127.0.0.1:8080/ or set PORT to choose another port. Opening index.html directly uses guest mode and cannot reach the account API.

## Structure

- `index.html` and `web/` contain the page structure, styles, topic catalog, study tools and account client. No frontend build is required.
- `src/main/java/app/notera/` contains the Spring Boot app, Spring Security configuration, account endpoints, progress validation and PostgreSQL operations.
- `src/main/resources/` contains application settings and SQL schema.
- `src/test/` contains JUnit tests. The optional browser checks under `tests/` use Node and Playwright with Chrome against a disposable local database.

## Accounts and storage

Guest progress stays in local storage. Registration copies guest progress to the new account. Signing into an existing account restores that account's plan. Export a backup from My library to transfer guest data between origins. Active timers are not included in exported backups.

The browser obtains a CSRF token from GET /api/session. Registration, login and logout use POST /api/register, /api/login and /api/logout. GET and PUT /api/progress read and update the signed-in student's study state. Conflicting updates return 409. Credentials are stored as salted password hashes. Each session uses an HTTP-only cookie.

## Deploy on Render with Neon

1. Create an isolated PostgreSQL database in [Neon](https://console.neon.tech/) near Singapore. Use a role that can create the Notera table in its own schema. Copy its PostgreSQL connection URI directly from the Connect dialog.
2. Open [Deploy to Render](https://render.com/deploy?repo=https://github.com/yatri04/Notera). Review the free Docker web service in Singapore. Enter the URI in the secret field `NEON_DATABASE_URL`. Never commit it or paste it into a chat. The app uses password authentication, TLS certificate verification and channel binding.
3. After Render reports a successful deploy, open `/healthz` on the assigned HTTPS domain. It should return `ok`. Register an account, save a topic, sign out and sign in again to check persistence.

The image runs as a non-root user. Render provides the port and HTTPS endpoint. The Blueprint uses manual deploys so a future push does not publish automatically. The free service can sleep while idle. The health check does not keep Neon busy.

The Windows launcher remains local-only. This version is for a small pilot. Password recovery, email verification and production abuse controls are not included. Use a unique password and export a progress backup from My library.
