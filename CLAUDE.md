# CLAUDE.md

## Deployment and environment

- This project is a web app that runs on **Railway**, not on the local machine.
- The app is deployed to Railway automatically from the `main` branch of this GitHub repository.
- The database is a **Railway PostgreSQL** database. It is available only through the `DATABASE_URL` environment variable on Railway.
- Do **not** set up a local database or run a local server.

## Workflow rules

- Before every push, run `npm run build` to make sure the app builds. Do not push if the build fails.
- After each finished task, commit and push to GitHub (`main`) so Railway deploys the new version.
