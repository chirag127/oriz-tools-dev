# oriz-tools-dev

Twelve free developer tools for ORIZ, served at `/tools/dev/<tool>/`. Every tool runs in the browser. Nothing is uploaded.

Tools: JSON, regex, JWT, Base64, URL encode, cron, SQL, subnet, code diff, Mermaid diagram, timestamp, UUID.

## Layout

- `site/` is the Astro site with React islands, Tailwind v4 and the oriz-kit shell.
- `subs/` is empty (leaf repo).

## Develop

```
cd site
pnpm install
pnpm test
pnpm build
```

The kit packages resolve from `oriz-site/subs/oriz-misc/subs/oriz-kit` through `file:` paths, so build from the full `oriz-site` checkout.

License: AGPL-3.0-or-later.
