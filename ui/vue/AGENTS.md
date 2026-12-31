# @inkline/vue

The Vue package of Inkline's components.

## Don't edit the components here

To change a component, edit its `.uf.tsx` source in [`ui/components/src/components/`](../components/src/components/) and build again, as [`ui/components/AGENTS.md`](../components/AGENTS.md) explains. This package builds from Unframework's Vue output, in three places:

- `ui/components/dist/vue/` is the output `pnpm --filter @inkline/components build` writes: the compiled components, and the `index.ts` (base) and `styled.ts` entries. Never hand-edit it.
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

Peer dependency: `vue` 3 or newer.

[`test/api.json`](./test/api.json) records this surface: the names each entry exports and each component's props, models and events. `pnpm --filter @inkline/components run api:check` builds the report of every framework package and fails when one differs from its `api.json`. CI runs it once, in the API Report job, and `pnpm run ready` runs it too. After an intended change, write the reports again with `pnpm --filter @inkline/components run api:update`, and list each changed line in this package's changeset.

## Build

The settings are in `@inkline/shared`: [`vite`](../shared/config/vite/vue.ts), [`tsdown`](../shared/config/tsdown/vue.ts) and [`tsconfig`](../shared/config/tsconfig/vue.json). This package's `vite.config.ts`, `tsdown.config.ts` and `tsconfig.json` load them, so change a setting there.

`vite build && tsdown`. Build `@inkline/components` first. `vite build` writes `index.js`, `styled.js` and `index.css` to `dist/`, and tsdown writes their declarations beside them through vue-tsc, `index.d.mts` and `styled.d.mts` ([`tsdown.config.ts`](./tsdown.config.ts)).

Last, the build copies the Vue registry items from `ui/components/dist/registry/vue/` to `dist/registry/`, and [docs/architecture.md](../../docs/architecture.md), "High-level flow", says what each one holds and where its files land in the project you add it to.

## Preview

[`wrangler.json`](./wrangler.json) is the `inkline-preview-vue` Worker, which the `inkline-preview` Workers Build deploys with the other previews. It serves the Vue preview that `pnpm --filter @inkline/components preview:build:vue` writes to `ui/components/preview-vue/`: every example and component on the vue target only. [`ui/components/AGENTS.md`](../components/AGENTS.md) lists all eight preview Workers.

## See also

- [`ui/components/AGENTS.md`](../components/AGENTS.md): where to edit the components.
- [docs/architecture.md](../../docs/architecture.md): how a component becomes seven packages.
