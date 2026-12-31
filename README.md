# labs.stormix.dev

The website of [Stormix Labs](https://github.com/stormixlabs), built with Astro and served by Cloudflare Workers.

```sh
pnpm install
pnpm dev      # work on the site
pnpm check    # type-check, build and try the deploy without publishing
pnpm run deploy  # build and publish to labs.stormix.dev
```

To add a project, add an entry to `src/data/projects.ts`, its two-letter symbol to `src/data/symbols.json` and a drawing to `src/components/scenes`. `src/lib/iso.ts` does the projection, and `src/components/Evidence.astro` pairs each drawing with its prompt.
