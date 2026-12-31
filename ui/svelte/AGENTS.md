# @inkline/svelte

The Svelte package of Inkline's components.

## Don't edit the components here

To change a component, edit its `.uf.tsx` source in [`ui/components/src/components/`](../components/src/components/) and build again, as [`ui/components/AGENTS.md`](../components/AGENTS.md) explains. This package builds from Unframework's Svelte output, in three places:

- `ui/components/dist/svelte/` is the output `pnpm --filter @inkline/components build` writes: the compiled components, and the `index.ts` (base) and `styled.ts` entries. Never hand-edit it.
- `src/` holds this package's build entries, which re-export those two files: `src/index.ts` the base components and `src/styled.ts` the styled ones. `src/styled.ts` also imports `virtual:styleframe.css`, so Vite extracts the stylesheet to `dist/index.css`.
- `.styleframe/` holds generated Styleframe artefacts. Never hand-edit them.

## Public surface

From [`package.json`](./package.json) `exports`:

| Subpath          | Contents                                                                |
| ---------------- | ----------------------------------------------------------------------- |
| `.`              | The base components.                                                    |
| `./styled`       | The styled components.                                                  |
| `./css`          | The compiled stylesheet.                                                |
| `./registry/*`   | The styled components as registry items, like `./registry/button.json`. |
| `./package.json` | The manifest.                                                           |

Peer dependency: `svelte` 5 or newer.

[`test/api.json`](./test/api.json) records this surface: the names each entry exports and each component's props, models and events. `pnpm --filter @inkline/components run api:check` builds the report of every framework package and fails when one differs from its `api.json`. CI runs it once, in the API Report job, and `pnpm run ready` runs it too. After an intended change, write the reports again with `pnpm --filter @inkline/components run api:update`, and list each changed line in this package's changeset.

## Build

The settings are in `@inkline/shared`: [`vite`](../shared/config/vite/svelte.ts), [`tsdown`](../shared/config/tsdown/svelte.ts) and [`tsconfig`](../shared/config/tsconfig/svelte.json). This package's `vite.config.ts`, `tsdown.config.ts` and `tsconfig.json` load them, so change a setting there.

`vite build && vite build --mode server && node scripts/declarations.ts && tsdown && rm -rf dist/.svelte2tsx`. Build `@inkline/components` first. Each entry ships twice, in three steps:

1. `vite build` compiles the components for the browser, to `index.js`, `styled.js` and `index.css`.
2. `vite build --mode server` compiles them for the server, to `index.server.js` and `styled.server.js`.
3. [`scripts/declarations.ts`](./scripts/declarations.ts) writes each component's declarations with svelte2tsx, on TypeScript 6, and tsdown bundles them into `index.d.mts` and `styled.d.mts` ([`tsdown.config.ts`](./tsdown.config.ts)).

`exports` picks the server or the browser build under the same conditions as Svelte's own runtime, in its order: `worker`, `browser`, then `default`, the server build. So a Cloudflare Worker and Node get the server build, and a browser bundle gets the browser build. `pnpm run test:packages svelte` checks each entry against Svelte's `exports`.

Last, the build copies the Svelte registry items from `ui/components/dist/registry/svelte/` to `dist/registry/`, and [docs/architecture.md](../../docs/architecture.md), "High-level flow", says what each one holds and where its files land in the project you add it to.

## Preview

[`wrangler.json`](./wrangler.json) is the `inkline-preview-svelte` Worker, which the `inkline-preview` Workers Build deploys with the other previews. It serves the Svelte preview that `pnpm --filter @inkline/components preview:build:svelte` writes to `ui/components/preview-svelte/`: every example and component on the svelte target only. [`ui/components/AGENTS.md`](../components/AGENTS.md) lists all eight preview Workers.

## See also

- [`ui/components/AGENTS.md`](../components/AGENTS.md): where to edit the components.
- [docs/architecture.md](../../docs/architecture.md): how a component becomes seven packages.
