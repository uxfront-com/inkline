# @inkline/angular

The Angular package of Inkline's components.

## Don't edit the components here

To change a component, edit its `.uf.tsx` source in [`ui/components/src/components/`](../components/src/components/) and build again, as [`ui/components/AGENTS.md`](../components/AGENTS.md) explains. This package builds from Unframework's Angular output, in three places:

- `ui/components/dist/angular/` is the output `pnpm --filter @inkline/components build` writes: the compiled components, and the `index.ts` (base) and `styled.ts` entries. Never hand-edit it.
- `src/` holds this package's build entries, which re-export those two files: `src/index.ts` the base components and `src/styled.ts` the styled ones. `src/styled.ts` also imports `virtual:styleframe.css`, so Vite extracts the stylesheet to `dist/index.css`.
- `.styleframe/` holds generated Styleframe artefacts. Never hand-edit them.

## Public surface

From [`package.json`](./package.json) `exports`:

| Subpath          | Contents                                                                  |
| ---------------- | ------------------------------------------------------------------------- |
| `.`              | The base components and their slot directives, like `IButtonBaseLeading`. |
| `./styled`       | The styled components and their slot directives, like `IButtonLeading`.   |
| `./css`          | The compiled stylesheet.                                                  |
| `./registry/*`   | The styled components as registry items, like `./registry/button.json`.   |
| `./package.json` | The manifest.                                                             |

Peer dependencies: `@angular/core` and `@angular/common` 22.

[`test/api.json`](./test/api.json) records this surface: the names each entry exports and each component's props, models and events, its selector, and each slot directive's selector. `pnpm --filter @inkline/components run api:check` builds the report of every framework package and fails when one differs from its `api.json`. CI runs it once, in the API Report job, and `pnpm run ready` runs it too. After an intended change, write the reports again with `pnpm --filter @inkline/components run api:update`, and list each changed line in this package's changeset.

`pnpm --filter @inkline/angular test` runs three tests. Build the package first, since all of them read `dist/`:

- `test/dist.test.ts` loads `dist/` with Angular's JIT compiler and checks that each component `api.json` lists carries its selector, an input for every prop and model, and an output for every event and model. It also checks each slot directive's selector, and that the bundles are compiled in partial mode. A component the compiler skipped still gets a definition in JIT, but with no inputs, so the input check is the one that catches it.
- `test/render.test.ts` server-renders the built `IButton` and `IButtonBase` with `label="Save"` and `[id]="'save'"`, and checks that each `<button>` has both.
- `test/dev-checks.test.ts` renders the built `ISwitch` in jsdom and checks that it warns only when nothing names it. It also bundles each entry the way an app does, with `test/bundle-as-app.ts`, and checks that `ngDevMode: "false"` drops every warning.

## Build

The settings are in `@inkline/shared`: [`vite`](../shared/config/vite/angular.ts), [`tsdown`](../shared/config/tsdown/angular.ts) and [`tsconfig`](../shared/config/tsconfig/angular.json). This package's `vite.config.ts`, `tsdown.config.ts` and three `tsconfig` files load them, so change a setting there.

`vite build`, with Analog's Angular plugin compiling the components in partial mode ([`angular.lib.json`](../shared/config/tsconfig/angular.lib.json), which `tsconfig.lib.json` extends, sets `compilationMode: "partial"`), as Angular libraries ship. The consuming app's Angular compiler links the declarations. The bundles go to `dist/fesm2022/`, because Analog's optimiser links only paths that match `/fesm20/`, and the stylesheet to `dist/index.css`. Build `@inkline/components` first.

The declarations come next, in two steps. `ngc -p tsconfig.types.json` compiles the components in partial mode again, to `dist/.ngc/`, so each class's declaration carries the `ɵɵComponentDeclaration` an app's compiler reads. tsdown then bundles the declarations into `dist/index.d.mts` and `dist/styled.d.mts`, with the recipe types a styled class names inlined ([`tsdown.config.ts`](./tsdown.config.ts)), and the build deletes `dist/.ngc/`. `tsconfig.lib.json` turns off the declarations Analog writes, since they re-export sources outside the package.

Two settings keep every component compiled:

- `tsconfig.lib.json` resolves modules the way Vite does (`moduleResolution: "bundler"`). Unframework's output imports its siblings without a file extension, like `../headless/i-button-base`. Under the root's `nodenext`, Analog resolves those as ECMAScript imports and fails, so the Angular compiler skips each styled component and Vite ships it as a plain decorator call with no inputs.
- `vite.config.ts` turns Analog's type checking on (`disableTypeChecking: false`), so an error like that fails the build. With it off, Analog drops the Angular compiler's errors from a build.

One more plugin in `vite.config.ts`, `inkline:keep-ng-dev-mode`, keeps the components' development warnings. Unframework compiles `isDev` to a check of Angular's `ngDevMode`, for the app's build to answer. Analog defines `ngDevMode` as `false` in every production build, so without the plugin our build drops the warnings for every app. The plugin also writes `process.env.NODE_ENV`, which `toast()` and `confirmDialog()` read for their warnings since a module can't read `isDev`, as the same answer to `ngDevMode`. The bundle also keeps the checks Angular's compiler adds, which name signals in Angular DevTools. An app's production build drops them all.

The output is minified without `compress`. With it, Oxc writes a long list of strings, like the Combobox's inputs, as `"a.b.c".split(".")`, and an app's Angular build fails on inputs that aren't an array literal.

Last, the build copies the Angular registry items from `ui/components/dist/registry/angular/` to `dist/registry/`, and [docs/architecture.md](../../docs/architecture.md), "High-level flow", says what each one holds and where its files land in the project you add it to.

## Preview

[`wrangler.json`](./wrangler.json) is the `inkline-preview-angular` Worker, which the `inkline-preview` Workers Build deploys with the other previews. It serves the Angular preview that `pnpm --filter @inkline/components preview:build:angular` writes to `ui/components/preview-angular/`: every example and component on the angular target only. [`ui/components/AGENTS.md`](../components/AGENTS.md) lists all eight preview Workers.

## Notable target behaviour

- Each component is a standalone component whose selector is its name in kebab case with Unframework's `uf-` prefix: `uf-i-button`, `uf-i-button-base`. Its host is `display: contents`, and a `class` or `style` on the host lands on its root element. Every other attribute and listener reaches the root through the `ufAttributes` and `ufListeners` inputs, since an attribute written on the host stays on the host.

## See also

- [`ui/components/AGENTS.md`](../components/AGENTS.md): where to edit the components.
- [docs/architecture.md](../../docs/architecture.md): how a component becomes seven packages.
