# monolith-docs

Source for the [Monolith documentation](https://monolith.yentheterrible.workers.dev/docs/).

The site is plain HTML, CSS and JavaScript. Pages and assets are in [public/](public/); the library itself is in [monolith](https://github.com/yentheterrible/monolith).

## Running locally

From the repo root, with Node.js installed:

```sh
npx wrangler dev
```

## Deployment

Cloudflare Workers serves the static files in `public/` using [wrangler.jsonc](wrangler.jsonc). There is no build step.

The connected deployment uses `main` and runs `npx wrangler deploy`. Keep the documentation in sync with the library.
