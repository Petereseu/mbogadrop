# MbogaDrop deployment

## Render

1. Push this project to GitHub.
2. Create a managed MySQL/MariaDB database with a public host.
3. In Render, create a Web Service from the GitHub repository and accept `render.yaml`.
4. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `FRONTEND_URL`.
5. Import `src/config/mbogadrop-schema.sql` into the managed database.
6. Deploy and verify `/api/health`.

## Custom domain

Add `mbogadrop.com` and `www.mbogadrop.com` to the Render custom domains, then add the DNS records shown in Render's dashboard.

Set `FRONTEND_URL=https://mbogadrop.com`.

## Docker hosting

```sh
npm run build
docker build -t mbogadrop .
docker run --env-file .env -p 5000:5000 mbogadrop
```
