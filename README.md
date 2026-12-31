# labs.stormix.dev

The website of [Stormix Labs](https://github.com/stormixlabs), built with Astro and served by Cloudflare Workers. The bench is drawn live by a small [Blood](https://blood-lang.org) module compiled to WebAssembly.

```sh
pnpm install
pnpm dev          # work on the site
pnpm bench        # compile the bench after changing it (needs Blood 0.0.22)
pnpm check        # type-check, build and try the deploy without publishing
pnpm run deploy   # build and publish to labs.stormix.dev
```

- `bench/` holds the Blood source: `raster.blood` draws, `bench.blood` stages the tools and moves the camera, and `sound.blood` lists the moments that make a sound.
- `src/bench/` holds the compiled module and the script that runs it, so you can work on the page without Blood. Its `sounds/` were made with ElevenLabs and only load once someone turns sound on.
- `src/data/tools.ts` holds the words. Its order has to match the order of the tools in `bench.blood`. Each tool's `number` is its place in the periodic table at the end of the page.

On the bench, dots mean something isn't there yet: a draft, a guess or something half forgotten. Everything else is solid.

## License

The code is licensed under the [GNU Affero General Public License, version 3 only](LICENSE). The recordings in `src/bench/sounds/` were made with ElevenLabs and aren't covered by it.
