# NairoHunt

NairoHunt is a mobile friendly rental marketplace for Nairobi and nearby towns. The app has distinct home seeker, property advertiser, and administrator accounts. It supports listing search, persistent favourites, advertiser listing management, enquiry records, listing reports, moderation, and audit notes for verification checks.

## Local setup

Use Node.js 22 or later and a new MySQL 8 database called `nairohunt`. Do not point this project at the old MbogaDrop database. Use `.env.example` as a reference for the required keys and update a private `.env` without overwriting existing credentials. Set `JWT_SECRET` to a cryptographically random value of at least 32 characters.

```sh
npm install
npm --prefix frontend install
npm run db:init
npm run frontend
```

In a second terminal run `npm start` to launch the API. The frontend opens at `http://localhost:5173`; the API listens on port 5000. In development, the home screen uses clearly labelled sample listings while the database is unavailable. Sign-up, accounts, real listings, saving across devices, reporting, and moderation need MySQL.

After connecting to MySQL, create the first administrator from secure, one-time environment variables `ADMIN_NAME`, `ADMIN_PHONE`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 16 characters:

```sh
npm run admin:create
```

Remove `ADMIN_PASSWORD` from the environment immediately after the account is created. Public registration cannot create an administrator account. Identity and property checks must be performed by an administrator and recorded; NairoHunt does not collect identity-document images or full document numbers.

For a local production build, run `npm run build` and `npm start` with `NODE_ENV=production`. The Express service serves the built app and the API from the same origin.

## Hosting recommendation

Railway is a good fit for this code because the included Dockerfile serves the React app and Express API together, while Railway provides a MySQL service. Create a Railway project, add a MySQL service, deploy this repository as a Dockerfile service, and connect its `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, and `MYSQLPASSWORD` variables to `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`. Add a generated `JWT_SECRET` and `NODE_ENV=production`. The container creates the schema idempotently and waits for the database before the service is marked healthy. Create the first admin account once, then remove its setup password variables. Set the service health check path to `/api/health`.

Railway lists Free as experimentation with $1 of monthly included usage; its Hobby plan is $5/month and includes $5 of usage, with additional resource use billed separately. Configure database backups and add a custom domain after the first deployment. Review current Railway usage and backup settings before going live.

## App installation

NairoHunt is an installable Progressive Web App. On an HTTPS deployment, select **Install app** in a supported browser. On iPhone/iPad, use Safari's Share menu and **Add to Home Screen**. The app shell and previously fetched same-origin pages are available offline; live search and account actions need a connection.

## Product boundaries

The MVP does not yet include a transactional email/SMS provider, phone OTP, password recovery, M-Pesa or other payment handling, multiple photo upload, map pins, push notifications, or native React Native Android/iOS packages. Listings can reference a single HTTPS-hosted image. Add these services and complete operational/legal review before a broad public launch.
