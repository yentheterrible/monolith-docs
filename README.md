# Monolith documentation

Source for the Monolith documentation site, hosted on Cloudflare Workers.

## Initial import

Upload `monolith-docs-github-ready.zip` to the repository root. The import workflow validates and extracts the site's static files into `public/`. Wait for the workflow to succeed before connecting Cloudflare. Once imported, edit files in `public/` directly.

## Cloudflare Workers Builds

- Existing Worker: `monolith`
- Production branch: `main`
- Root directory: `/`
- Build command: none
- Deploy command: `npx wrangler deploy`

The Wrangler configuration serves `public/` without a server script. No manual API secrets are needed for the native Cloudflare Git integration.
