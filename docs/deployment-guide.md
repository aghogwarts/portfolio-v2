# Portfolio v2 deployment guide

This document describes the public architecture and repeatable deployment
process for the portfolio. It deliberately omits origin addresses, SSH
fingerprints, private keys, account identifiers, local computer paths, and
incident-specific server details.

## Branches and release status

As of 2026-11-05:

- `main` contains the redesign, served locally from `/` with seven inner pages.
  A normal build includes all eight routes; no concept build flag is needed.
- `master` preserves the older site and is still the automatic deployment branch.
- `.github/workflows/deploy.yml` uses `push.branches: [master]`, plus manual
  `workflow_dispatch`. Making `main` GitHub's default branch does not change
  that push filter or deploy the redesign.
- The current workflow has no job-level branch condition. For a manual run,
  explicitly select `master` while the redesign is unfinished; selecting `main`
  can deploy its current contents. A master-only job guard has been discussed
  but has not been applied.

Pushing work to `main` does not automatically deploy with the current workflow.
Pushing `master` can deploy. A local build does not contact or modify the VPS.

When ready to release, approve the cutover separately: finish the editable
content, review the eight root pages, change the deployment push filter to
`main`, and add a matching job condition if manual runs should also be restricted:

```yaml
jobs:
  deploy:
    if: github.ref == 'refs/heads/main'
    # Keep the existing runner and deployment steps.
```

Then retire deployment from the archived `master` branch. Workflows are stored
per branch: changing the workflow on `main` alone does not disable the old
workflow on `master`. Retire that branch's deployment workflow, or enforce
main-only production access through an appropriately configured environment,
before treating it as a non-deploying archive. Keep the older site on `master`;
do not merge the redesign into it. This describes future release work, not
changes already made.

## Architecture

```text
Visitor
  -> Cloudflare DNS, proxy, and edge TLS
  -> Nginx on the VPS using a trusted origin certificate
  -> Astro static files
```

- Application: Astro static site
- Production domain: `anshgoyal.dev`
- Alternate hostname: `www.anshgoyal.dev`
- Edge provider and registrar: Cloudflare
- Origin web server: Nginx on Ubuntu
- Origin certificate: Let's Encrypt, managed by Certbot
- Build output: `dist/`

## DNS and TLS

Cloudflare should contain:

| Type    | Name  | Target             | Proxy   |
| ------- | ----- | ------------------ | ------- |
| `A`     | `@`   | VPS origin address | Proxied |
| `CNAME` | `www` | `anshgoyal.dev`    | Proxied |

Cloudflare SSL/TLS mode must be **Full (strict)**. Do not use Flexible mode:
the connection from Cloudflare to the origin must also use trusted HTTPS.

The Nginx virtual host must include both names:

```nginx
server_name anshgoyal.dev www.anshgoyal.dev;
```

The initial certificate can be requested after DNS points to the VPS and port
80 is reachable:

```bash
certbot --nginx --redirect \
  --email <ACME_ACCOUNT_EMAIL> \
  --agree-tos \
  --no-eff-email \
  -d anshgoyal.dev \
  -d www.anshgoyal.dev
```

What this does:

- asks Let's Encrypt to validate both hostnames;
- stores the certificate and private key under `/etc/letsencrypt/`;
- updates the matching Nginx virtual host;
- redirects HTTP traffic to HTTPS;
- configures unattended renewal through Certbot's systemd timer.

Safe read-only or simulation checks:

```bash
nginx -t
systemctl status certbot.timer --no-pager
certbot renew --dry-run
```

`nginx -t` validates configuration without reloading Nginx. The Certbot dry
run uses Let's Encrypt's staging service to test renewal without replacing the
production certificate.

## Manual build

Use Node.js 22.23.4 or newer, as required by `package.json`, and run:

```bash
npm ci
npm run build
```

`npm ci` installs exactly the dependency versions in `package-lock.json`.
`npm run build` generates the production site in `dist/`.

The result depends on the checked-out branch. On `main`, the redesign is already
the root website; the older site is built from `master`. Review locally with
`npm run preview` before any approved deployment.

The origin must serve the contents of `dist/`, not a nested `dist/dist/`
directory. When copying files, the trailing slash matters:

```bash
rsync --recursive --times --compress \
  --delete-delay --delay-updates \
  --rsh="ssh -i <DEPLOY_KEY_FILE> -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes" \
  dist/ deploy@<ORIGIN_HOST>:.
```

This matches the workflow's destination: `.` is the dedicated deployment user's
restricted upload root. Its host-side path is configured on the server; do not
assume a host absolute path is available inside that account's view. The trusted
host entry must already be installed in the SSH client's known_hosts file.

The trailing slash copies the _contents_ of `dist/` into that root.
`--delete-delay` also removes obsolete destination files after transfer, and
`--delay-updates` postpones replacing updated files until the transfer finishes.
This is a real deployment command, not a dry run; obtain approval before running
it. This documentation update does not execute it.

## CI/CD security requirements

Automated deployments must follow these rules:

1. Use a dedicated unprivileged deployment account, never `root`.
2. Use a dedicated SSH key used only by this repository's deployment job.
3. Store the private key and origin host in GitHub Actions secrets; never put
   their values in the repository, workflow logs, issues, or documentation.
4. Verify the origin's SSH host key rather than disabling host checking.
5. Grant the deployment account write access only to the site release path.
6. Set workflow permissions to `contents: read`.
7. Pin third-party actions to full commit SHAs, or avoid them when a small
   auditable shell command is sufficient.
8. Do not reload Nginx merely because static files changed; Nginx reads those
   files per request.

A Cloudflare cache purge is normally unnecessary for this site. Astro gives
static assets content-hashed names and long-lived immutable cache headers,
while Cloudflare does not cache HTML by default unless a Cache Rule changes
that behavior.

## Secrets inventory

The deployment workflow may require the following GitHub Actions secrets:

| Secret               | Purpose                          |
| -------------------- | -------------------------------- |
| `SERVER_HOST`        | Origin hostname or address       |
| `DEPLOY_SSH_KEY`     | Dedicated deployment private key |
| `SERVER_KNOWN_HOSTS` | Trusted SSH host-key entry       |

The current workflow uses the literal unprivileged username `deploy`. A non-secret
repository variable can be introduced later if the workflow is changed to read it:

| Variable      | Suggested value |
| ------------- | --------------- |
| `DEPLOY_USER` | `deploy`        |

Do not reuse a personal or root SSH private key. Do not paste secret values
into chat, screenshots, Markdown files, or terminal commands that will be
captured in shell history.

## Verification after deployment

Check the public edge:

```bash
curl -I https://anshgoyal.dev
curl -I https://www.anshgoyal.dev
```

Expected results include a successful HTTPS response and Cloudflare response
headers. Then open the site in a browser and test navigation, images, fonts,
and the routes built by the deployed branch. After the redesign release, review
all seven destinations plus AG/Escape return navigation and the information
dialog. Browser checks are a release review, not a reason to redeploy repeatedly.

On the origin, use read-only checks when troubleshooting:

```bash
nginx -t
systemctl is-active nginx
ls -la /var/www/portfolio/dist
```

## Change-control rule

Before changing the VPS, state the exact commands, what each command does,
the expected effect, risk, and rollback plan. Obtain explicit approval before
running package operations, editing server files or permissions, changing
users, SSH, Nginx, certificates or firewall rules, reloading services,
rebooting, or deploying.

Keep detailed incident notes in a private operational journal outside Git
tracking. Only generalized, redacted documentation belongs in this public
repository.
