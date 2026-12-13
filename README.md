# Monolith / Documentation

Source for the documentation website of [Monolith](https://github.com/yentheterrible/monolith), a component-based Luau interface framework.

**[Live documentation](https://monolith.yentheterrible.workers.dev/docs/)** · [Library source](https://github.com/yentheterrible/monolith) · [Gallery](https://monolith.yentheterrible.workers.dev/docs/gallery/)

## Structure

| Path | Purpose |
| :--- | :--- |
| `public/` | Static HTML, CSS, JavaScript and website assets. |
| `migration/` | Migration materials. |
| `wrangler.jsonc` | Cloudflare Workers static asset configuration. |

## Local development

With Node.js installed, run from the repository root:

```sh
npx wrangler dev
```

Edit files in `public/`. The site is served as static assets; no separate application server or build step is required.

## Deployment

Production uses Cloudflare Workers with the following configuration:

| Setting | Value |
| :--- | :--- |
| Worker | `monolith` |
| Production branch | `main` |
| Root | `/` |
| Build command | None |
| Deploy command | `npx wrangler deploy` |

Pushes to `main` trigger the connected deployment. Keep examples and API references synchronized with the library, and verify links and responsive layouts before publishing changes.
