# monolith-docs

Source for the [Monolith documentation](https://monolith.yentheterrible.workers.dev/docs/).

The site is plain HTML, CSS and JavaScript. Pages and assets are in [public/](public/); the library itself is in [monolith](https://github.com/yentheterrible/monolith).

## Running locally

From the repo root, with Node.js installed:

```sh
npx wrangler dev
```

## Check links

```sh
python3 tools/check-links.py
python3 -m unittest discover -s tests
```

The checker covers local HTML links, asset references, fragment IDs and search result URLs. External sites and browser behavior are not checked.

## Deployment

Cloudflare Workers serves the static files in `public/` using [wrangler.jsonc](wrangler.jsonc). There is no build step.

The connected deployment uses `main` and runs `npx wrangler deploy`. The installation examples follow the library's `main` branch. The API reference records its source snapshot; the development notes link to newer verification results.
