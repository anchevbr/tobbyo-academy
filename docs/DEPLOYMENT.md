# Deployment

> Public deployment, DNS changes, paid hosting and third-party services need explicit approval from the owner.
> Until the switch-over below is done, academy.tobbyo.com is still served by tobbyo-website.

## How academy.tobbyo.com is served

The Academy runs on the same Hostinger VPS as tobbyo.com (`srv2213720`), as its own Docker Manager project:

```
 browser ──HTTPS──▶ Caddy (project "tobbyo") ──┬──▶ web:8080              tobbyo.com, fanari., seedform.
                    certificates, www redirect  └──▶ tobbyo-academy:8080   academy.tobbyo.com (project "tobbyo-academy")
                                      shared Docker network "tobbyo-edge"
```

- **Project "tobbyo-academy"** (`deploy/hostinger/docker-compose.yml`): a `node:22-alpine` container that fetches this
  repository with a read-only GitHub token, runs `npm install` and `node tools/build.ts`, and serves the build with
  `server/server.ts`. It publishes no port; it joins the network `tobbyo-edge` as `tobbyo-academy`.
- **Caddy stays in project "tobbyo"** (tobbyo-website): it already holds ports 80 and 443 and the certificates. Its
  Caddyfile has a block for `academy.tobbyo.com` that forwards to `tobbyo-academy:8080`, and the Caddy service joins
  `tobbyo-edge`. Both projects declare the network by the same name, so either can start first.
- **Data**: exam attempts and certificates in the volume `data` (`/data/academy/`). Back it up: certificates must stay
  verifiable. To delete a certificate on request, remove `/data/academy/certificates/<ID>.json`.
- **Private while tobbyo.com is private**: `SITE_ACCESS=private` with the same `SITE_USER` and `SITE_PASSWORD` as the
  "tobbyo" project. The sign-in cookie belongs to each host, so academy.tobbyo.com asks once on its own.
- **Update**: push to `main`, then restart the "tobbyo-academy" project (about a minute; if the fetch or the build fails,
  the previous build keeps being served).

The GitHub token: GitHub → Settings → Developer settings → Fine-grained tokens → Generate. Repository access: only
`anchevbr/tobbyo-academy`; permissions: Contents read-only. Enter it in hPanel only; never commit it. Renew it before it
expires.

## Switch-over from tobbyo-website (once)

Today tobbyo-website builds and serves the Academy itself. The branch `academy-split` in tobbyo-website removes it and
points Caddy at this project. Do these steps together, in this order:

1. **Create the project.** hPanel → VPS → Docker Manager → new project `tobbyo-academy` from
   `deploy/hostinger/docker-compose.yml`. Variables: `GITHUB_TOKEN` (the token above), `SITE_ACCESS=private`,
   `SITE_USER` and `SITE_PASSWORD` (the same as the "tobbyo" project). Start it; the log ends with
   `Tobbyo Academy on http://0.0.0.0:8080`.
2. **Copy the exam data** from the "tobbyo" project's data volume, so certificates already issued stay verifiable.
   Over SSH (`docker volume ls` shows the exact volume names; Docker Manager prefixes them with the project name):

   ```sh
   docker run --rm -v tobbyo_enquiries:/from:ro -v tobbyo-academy_data:/to alpine \
     sh -c 'cp -a /from/academy /to/ && chown -R 1000:1000 /to/academy'
   ```

   Nothing else in that volume (enquiries, Fanari, Seedform) is copied.
3. **Merge `academy-split` in tobbyo-website** and restart the "tobbyo" project. Its Caddy now forwards
   academy.tobbyo.com to this project; tobbyo.com keeps its Academy links and redirects `/en/academy/…` here.
4. **Check**: https://academy.tobbyo.com/ asks for the login, then shows the catalogue; a lesson runs Python and passes an
   exercise (Pyodide is not covered by the automated tests); `/certificate/?id=<an issued ID>` verifies it;
   https://tobbyo.com/en/academy/ redirects to https://academy.tobbyo.com/.

**Rollback**: revert the merge in tobbyo-website and restart the "tobbyo" project; it serves the Academy again. Copy any
certificate issued in the meantime back (the same command with the volumes swapped).

## Other ways to run it

- **One container**: `docker build -t tobbyo-academy .` then
  `docker run -p 127.0.0.1:8080:8080 -v academy-data:/data --read-only --tmpfs /tmp tobbyo-academy`, behind a proxy that
  terminates TLS, with `TRUST_PROXY=true`. `/healthz` answers `ok`.
- **Static host + small API**: `dist/` works on any host that applies `dist/_headers`; route `/api/academy/` to
  `node server/server.ts`, which needs `courses/` for the exam banks.

## Environment variables

See `.env.example`. Never commit `.env`.
