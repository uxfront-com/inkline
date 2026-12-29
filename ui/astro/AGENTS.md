# @inkline/astro

The Astro package of Inkline's components.

## Don't edit the components here

To change a component, edit its `.uf.tsx` source in [`ui/components/src/components/`](../components/src/components/) and build again, as [`ui/components/AGENTS.md`](../components/AGENTS.md) explains. This package builds from Unframework's Astro output, in three places:

- `ui/components/dist/astro/` is the output `pnpm --filter @inkline/components build` writes: the compiled components, and the `index.ts` (base) and `styled.ts` entries. Never hand-edit it.
- `src/` holds this package's build entries. `src/index.ts` re-exports Unframework's `index.ts`, the base components, `src/css.ts` imports `virtual:styleframe.css`, so Vite extracts the stylesheet to `dist/index.css`, and `src/styleframe.ts` re-exports `virtual:styleframe`, so Vite emits the recipe functions to `dist/styleframe.js`.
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

Peer dependency: `astro` 7.

[`test/api.json`](./test/api.json) records this surface: the names each entry exports and each component's props, models and events. `pnpm --filter @inkline/components run api:check` builds the report of every framework package and fails when one differs from its `api.json`. CI runs it once, in the API Report job, and `pnpm run ready` runs it too. After an intended change, write the reports again with `pnpm --filter @inkline/components run api:update`, and list each changed line in this package's changeset.

## Build

The settings are in `@inkline/shared`: [`vite`](../shared/config/vite/astro.ts), [`tsdown`](../shared/config/tsdown/astro.ts) and [`tsconfig`](../shared/config/tsconfig/astro.json). This package's `vite.config.ts`, `tsdown.config.ts` and `tsconfig.json` load them, so change a setting there. Its `tsconfig.json` keeps its own `include`, which names component families.

`vite build && tsdown && node scripts/recipe-imports.ts`. Build `@inkline/components` first. tsdown never runs Vite plugins, so the build goes in three steps:

1. `vite build` runs Styleframe's plugin over two entries. `src/css.ts` gives the stylesheet, and `src/styleframe.ts` gives the recipe functions the styled components call. Both come from the same plugin run, so the class names the recipes return match the stylesheet's.
2. tsdown bundles the two entries, `.` from Unframework's `index.ts` and `./styled` from its `styled.ts`, with their declarations, and copies into `dist/` the `.astro` components, the type modules their frontmatter imports, the Unframework helpers they import from `_unframework/`, the listbox's rows the Select and the Combobox draw from in `options/listbox.ts`, the stylesheet and the recipe module.
3. [`scripts/recipe-imports.ts`](./scripts/recipe-imports.ts) points the `virtual:styleframe` import of each styled component, and of a plain module that calls a recipe for one, like the Date Picker's `fieldClass.ts`, at `dist/styleframe.js`, since only a build with Styleframe's plugin resolves `virtual:styleframe`. It deletes the plain modules in `dist/components/` that nothing there imports: Unframework copies the ones that run in the page, like the Tooltip's `layer.ts`, and no `.astro` file uses them. It then fails the build on any import in `dist/` that a project installing the package couldn't resolve, like a `virtual:` one or a relative path with no file behind it.

Last, the build copies the Astro registry items from `ui/components/dist/registry/astro/` to `dist/registry/`, and [docs/architecture.md](../../docs/architecture.md), "High-level flow", says what each one holds and where its files land in the project you add it to.

## Preview

[`wrangler.json`](./wrangler.json) is the `inkline-preview-astro` Worker, which the `inkline-preview` Workers Build deploys with the other previews. It serves the Astro preview that `pnpm --filter @inkline/components preview:build:astro` writes to `ui/components/preview-astro/`: every example and component on the astro target only. [`ui/components/AGENTS.md`](../components/AGENTS.md) lists all eight preview Workers.

## Notable target behaviour

- Astro renders on the server only, so a component's event handlers, watchers and models do nothing in the browser. `unframework test` skips the specs that need interactivity on Astro.

## See also

- [`ui/components/AGENTS.md`](../components/AGENTS.md): where to edit the components.
- [docs/architecture.md](../../docs/architecture.md): how a component becomes seven packages.
