# Unique Rajak — portfolio & developer toolbox

Personal portfolio with a set of developer tools that run 100% in the browser.
Built with Astro, React islands, TypeScript and Tailwind CSS.

## Run it locally

Needs Node.js 20 or newer (https://nodejs.org).

```bash
npm install
npm run dev        # http://localhost:4321/
```

Other commands:

```bash
npm test           # unit tests for the tool logic
npm run build      # static site into dist/
npm run preview    # serve the built site at http://localhost:4321/
```

## Editing content

All personal content (bio, stats, experience, education, certifications, projects, links) is in
`src/data/profile.ts`. Replace `public/avatar.svg` with a real photo and update `photo` there.

## Tools

| Tool | Page |
| --- | --- |
| Text / Config Diff | `/tools/diff` |
| Regex Tester | `/tools/regex` |
| Password / Secret Generator | `/tools/password` |
| .gitignore Generator | `/tools/gitignore` |
| JSON Formatter, CSV ↔ JSON, Base64, URL, JWT, Hash, UUID, Epoch | `/tools/<name>` |

Tool logic lives in `src/lib/`, UI in `src/components/tools/`, and the list of tools in `src/lib/tools-registry.ts`.

## Deploying

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main`
(Settings → Pages → Source: GitHub Actions). The site is served at `https://uniquerajak.com.np`.

### Custom domain: uniquerajak.com.np

- `astro.config.mjs` defaults to `https://uniquerajak.com.np` at `/`. Repository variables `SITE_URL` and `BASE_PATH` override it.
- Settings → Pages → Custom domain is `uniquerajak.com.np`, with "Enforce HTTPS" on.
- DNS is on Cloudflare (DNS only, not proxied): the apex has GitHub Pages A/AAAA records and `www` has a CNAME to `unikrzk911.github.io`.

A `CNAME` file isn't needed because the site deploys through GitHub Actions; the custom domain setting lives in the repo settings.

Every internal link goes through `src/lib/url.ts`, which uses the base path.
