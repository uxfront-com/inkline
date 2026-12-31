# @inkline/qwik

The Qwik package of Inkline's components.

## Don't edit the components here

To change a component, edit its `.uf.tsx` source in [`ui/components/src/components/`](../components/src/components/) and build again, as [`ui/components/AGENTS.md`](../components/AGENTS.md) explains. This package builds from Unframework's Qwik output, in three places:

- `ui/components/dist/qwik/` is the output `pnpm --filter @inkline/components build` writes: the compiled components, and the `index.ts` (base) and `styled.ts` entries. Never hand-edit it.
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

Peer dependency: `@qwik.dev/core` 2.0.0-rc.5 exactly, the version Unframework generates the components for. Move it with the catalog when Inkline moves to a newer Unframework.

[`test/api.json`](./test/api.json) records this surface: the names each entry exports and each component's props, models and events. `pnpm --filter @inkline/components run api:check` builds the report of every framework package and fails when one differs from its `api.json`. CI runs it once, in the API Report job, and `pnpm run ready` runs it too. After an intended change, write the reports again with `pnpm --filter @inkline/components run api:update`, and list each changed line in this package's changeset.

## Build

The settings are in `@inkline/shared`: [`vite`](../shared/config/vite/qwik.ts), [`tsdown`](../shared/config/tsdown/qwik.ts) and [`tsconfig`](../shared/config/tsconfig/qwik.json). This package's `vite.config.ts`, `tsdown.config.ts` and `tsconfig.json` load them, so change a setting there.

`vite build --mode lib && tsdown`. Output goes to `dist/`: `index.qwik.mjs`, `styled.qwik.mjs` and `index.css`, and tsdown writes the declarations, `index.d.mts` and `styled.d.mts` ([`tsdown.config.ts`](./tsdown.config.ts)). Without `--mode lib`, Qwik's Vite plugin runs an app build, which writes neither entry. Qwik's plugin names assets by their hash, so `vite.config.ts` gives the stylesheet its fixed name. Build `@inkline/components` first.

[`tsconfig.json`](./tsconfig.json) resolves modules the way Vite does (`moduleResolution: "bundler"`). Unframework's output imports its siblings without a file extension, like `../../dialog/headless/IDialogBase`. Under the root's `nodenext`, TypeScript can't resolve those, and tsdown prints no error and writes the props they give as `Omit<any, …>`, so an app's type check rejects every prop of a copied Drawer, and accepts any prop on a component from `./styled`. `pnpm run test:packages qwik` fails when a declaration holds one.

`vite.config.ts` also names every chunk the two entries share `build/<name>.qwik.mjs`, since an app's Qwik optimizer reads only the `.qwik.mjs` files of a package, and a component in a file with another name throws when the app renders it. The chunk's exports keep their names too (`minifyInternalExports: false`). Shortened, one can come out as `$`, and the optimizer takes a call to a `$` import for its own marker, so every styled component throws on the app's server.

Last, the build copies the Qwik registry items from `ui/components/dist/registry/qwik/` to `dist/registry/`, and [docs/architecture.md](../../docs/architecture.md), "High-level flow", says what each one holds and where its files land in the project you add it to.

## Tests

`pnpm --filter @inkline/qwik test` runs two tests of the package's build. Turbo doesn't see that a component changed, so `pnpm run test` can answer from its cache: after a component change, build, then run this command.

[`test/resume.test.ts`](./test/resume.test.ts) resumes a page. A Qwik page resumes from the server's markup and never runs a component's setup in the browser, which Unframework's target tests don't show, since they mount each component there. So the test renders the package's build on Qwik's server, enters a time in the Time Picker, and resumes the page. It uses Qwik's own test document, since jsdom can't match an attribute like `q:container` in a selector.

[`test/optimizer.test.ts`](./test/optimizer.test.ts) runs the Qwik optimizer on the build, with the settings of an app's production build, dev server and server render, and fails when a module it writes uses a name that nothing declares. The first test can't see that, since no app's optimizer runs there. [docs/authoring-components.md](../../docs/authoring-components.md), "Common gotchas", says what loses a name and how to fix it. `pnpm run test:registry qwik` also checks a real app: it uses the File Upload there, and type-checks the copied List.

## Preview

[`wrangler.json`](./wrangler.json) is the `inkline-preview-qwik` Worker, which the `inkline-preview` Workers Build deploys with the other previews. It serves the Qwik preview that `pnpm --filter @inkline/components preview:build:qwik` writes to `ui/components/preview-qwik/`: every example and component on the qwik target only. [`ui/components/AGENTS.md`](../components/AGENTS.md) lists all eight preview Workers.

## Notable target behaviour

- [`package.json`](./package.json) also declares a top-level `"qwik": "./dist/index.qwik.mjs"` field, which Qwik's tooling reads.

## See also

- [`ui/components/AGENTS.md`](../components/AGENTS.md): where to edit the components.
- [docs/architecture.md](../../docs/architecture.md): how a component becomes seven packages.
