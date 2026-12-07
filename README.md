# Monolith documentation

Source for the Monolith documentation site, hosted on Cloudflare Workers.

The V6 website is stored in `public/`. Edit the HTML, CSS, JavaScript and assets there; pushes to `main` trigger the connected Cloudflare Workers build.

## Deployment

- Worker: `monolith`
- Production branch: `main`
- Root directory: `/`
- Build command: none
- Deploy command: `npx wrangler deploy`

The Wrangler configuration serves `public/` as static assets without a server script.

Live documentation: https://monolith.yentheterrible.workers.dev/docs/
