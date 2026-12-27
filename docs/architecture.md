# Architecture

Inkline is a UI library in seven frameworks. Each component is written once as a `.uf.tsx` file in [`ui/components`](../ui/components/), and [Unframework](https://unframework.dev) compiles it to idiomatic React, Vue 3, Svelte 5, Solid, Angular, Qwik and Astro components, styled with [Styleframe](https://github.com/styleframe-dev/styleframe). No framework runtime of Inkline's ships in the output. The one module the packages share, [`@inkline/shared`](../ui/shared/AGENTS.md), keeps the page's live region and its open dialogs.

This page follows a component from its source to the seven packages, and shows how it's tested. To write one, read [authoring-components.md](./authoring-components.md). [ADR-012](./adrs/012-components-compile-with-unframework.md) records the decision.

## High-level flow

```
ui/components/src/**/*.uf.tsx
        │  scripts/styleframe-types.ts, unframework build, then scripts/barrels.ts
        ▼
ui/components/dist/<target>/   (index.ts: base, styled.ts: styled)
        │  each package's build (vite build, a server build on Svelte and Solid, then the declarations)
        ▼
ui/<framework>/dist/           (the published entries: ., ./styled, ./css, ./registry/*)
```

A second Unframework build writes the styled components as code to install. Each package and the website ship that code too, as step 4 says.

1. **Compile.** `pnpm --filter @inkline/components build` first writes Styleframe's type declarations to `ui/components/.styleframe/` with [`scripts/styleframe-types.ts`](../ui/components/scripts/styleframe-types.ts), since they type `virtual:styleframe` for the type check and `unframework build` doesn't run Styleframe's plugin. Then it runs `unframework build`, which compiles every `.uf.tsx` under `src/` to each target's tree in `dist/<target>`. It also copies the plain `.ts` modules the sources import, like each family's `types.ts`, the generated `src/recipes.ts` and the [shared positioning](../ui/components/AGENTS.md#shared-positioning) in `src/floating/`, and writes a barrel, `index.ts`.
2. **Split.** [`scripts/barrels.ts`](../ui/components/scripts/barrels.ts) splits each barrel into the two entries the packages ship: `index.ts` exports the base components, those under a `headless/` directory, and `styled.ts` those under `styled/`. It fails on any other line. Then `index.ts` also exports the functions a family lists in its `family.ts`, like `toast()` and its types, and `fileOf()`, on every target but Astro, and the types of data it lists there, like `Command` and `FileUploadItem`, on every target. [`scripts/families.ts`](../ui/components/scripts/families.ts) reads those files.
3. **Package.** Each `ui/<framework>` package keeps its Vite library build, with the settings in [`ui/shared/config/`](../ui/shared/config/) and Styleframe's plugin, which serves `virtual:styleframe`, the recipes the components import. Its entries re-export the two files in `ui/components/dist/<framework>`: `.` the base components, which import no recipe, and `./styled` the styled ones. Its `./css` entry is the stylesheet Vite extracts from `virtual:styleframe.css`. A plain module ends up inside the package's build, and the npm package it imports stays an import: `@inkline/shared`, which holds the state a page has one of, is a dependency of all seven, and `@floating-ui/dom` is a dependency of the six packages that run in the page, and `external` in their Vite configs. Svelte and Solid build each entry twice, for the browser and for the server, and `exports` picks one under the same conditions as the framework's runtime. Then each package writes its type declarations into `dist/`, with tsdown, vue-tsc, svelte2tsx or `ngc`, as its `AGENTS.md` says. `pnpm run test:packages` packs every package and checks its entries, its types and a server render in a fresh project. Astro's package ships the `.astro` files as they are, so its build also emits the recipes to `dist/styleframe.js` and points the components' imports there, and deletes the plain modules nothing on Astro imports, as [`ui/astro/AGENTS.md`](../ui/astro/AGENTS.md) explains.
4. **Registry.** The components' `build` ends with `pnpm --filter @inkline/components registry`. That writes each styled component as a registry item, in the format shadcn's command installs. It runs `unframework build` again, with [`unframework.registry.config.ts`](../ui/components/unframework.registry.config.ts). Its `imports` map makes each styled component import its base from `@inkline/<framework>`. Then [`scripts/registry.ts`](../ui/components/scripts/registry.ts) writes one JSON file for each component to `ui/components/dist/registry/<framework>/`, and an `index.json` that lists them. Each package's build copies its framework's folder to `ui/<framework>/dist/registry/`, and the website's `generate` copies every folder to `/r/<framework>/`.

A registry item is self-contained. It holds the styled component, its recipe file and every file they reach by a relative import, and each one lands under `src/inkline/`. The Button's item also holds the Spinner, and `meta.requires` names it. An item pins `@inkline/<framework>` and `@inkline/theme` to the versions in their manifests at build time, so it names what's released with it.

The [`inkline`](../tooling/cli/README.md) command reads these items from the `@inkline/<framework>` a project has installed. `inkline add` writes an item's files, and `inkline diff` compares them with the project's copies. A name that package doesn't have is read from Inkline Pro's endpoint, with the reader's license key ([ADR-015](./adrs/015-nine-families-are-pro-behind-a-license-key.md)). shadcn's command installs the same items from the website, by their URL, like `https://inkline.io/r/react/button.json`.

The components' outputs import `virtual:styleframe` as written. Unframework passes it through for the recipe functions a `class` calls, so a recipe's props are typed from `src/recipes.ts`, which [`scripts/recipes.ts`](../ui/components/scripts/recipes.ts) generates from the `*.styleframe.ts` files.

## Packages

| Package                                                | Role                                                                                                                                                                             |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@inkline/components` (private)                        | The `.uf.tsx` sources, their recipes, tests and examples                                                                                                                         |
| `@inkline/{react,vue,svelte,solid,angular,qwik,astro}` | The published packages, built from Unframework's output                                                                                                                          |
| `@inkline/theme`                                       | The Styleframe recipes the components' `*.styleframe.ts` files call                                                                                                              |
| `@inkline/shared`                                      | The live region and the stack of open dialogs every package in a page shares, and the build settings of Inkline's repositories ([`ui/shared/AGENTS.md`](../ui/shared/AGENTS.md)) |
| `inkline` (`tooling/cli`)                              | The command that copies a styled component into a project, and compares the copy                                                                                                 |
| `@inkline/toolchain-angular` (private)                 | Angular's compiler stack on TypeScript 6, where the test and preview tools load it                                                                                               |
| `@inkline/agents-check` (private)                      | Checks that every relative link in the contributor docs resolves                                                                                                                 |
| `@inkline/package-check` (private)                     | Packs each framework package and checks it in a fresh project                                                                                                                    |
| `@inkline/registry-check` (private)                    | Runs `inkline add` and shadcn's command in each framework's starter app, and `inkline add` with each package manager                                                             |
| `website` (`apps/docs`)                                | The documentation site                                                                                                                                                           |

Inkline's compiler packages were removed once the components moved to Unframework.

## Testing

Seven checks cover the components and the command that copies them:

- **`pnpm --filter @inkline/components test:targets`** runs `unframework test`: every case under [`ui/components/test/`](../ui/components/test/) on every target, in Chromium and in a server render. A case's spec mounts a component, or a harness parent that fills its slots or binds its models, acts through `view.user` and checks the ARIA tree, axe-core and the component's own states. Each `expectParity` compares the target's DOM, ARIA tree, steps, geometry and pixels with what Vue, the reference, wrote under the case's `__expected__/`.
- **`pnpm --filter @inkline/components visual`** runs `unframework visual`: every `*.example.uf.tsx` on every target, with its geometry and pixels compared with Vue's in the same run.
- **`pnpm --filter @inkline/components test:recipes`** checks that `src/recipes.ts` is current, that the barrel split and the API report's diff work, that each registry item holds everything its files import, that a shard of the component tests keeps each case whole, that no example sets an inline style, and that each styled component has a numbered anatomy example.
- **`pnpm --filter @inkline/components api:check`** builds each framework package's API report from its build, the names each entry exports, each component's props, models and events and the functions it exports beside them, like `toast`, with its selector and the slot directives on Angular, and compares it with the committed [`test/api.json`](../ui/react/test/api.json). When one differs, it prints the lines that differ and fails. CI runs it once, in the API Report job, and `api:update` writes the reports again ([ADR-013](./adrs/013-api-reports-are-checked-once.md)).
- **`pnpm run test:registry`** first loads two copies of the packed `@inkline/shared` in one page, which have to share one live region and one stack of dialogs. Then it adds the Button's registry item to each framework's starter app with `inkline add`, then with shadcn's command from a local URL that stands in for the website, and both have to leave the same project. The app builds, type-checks and renders, in Chromium and from the server's HTML, and then an override in the copied recipe file has to change the Button. On Qwik, it also adds the File Upload, and chooses, reads back and sends files with it in the built app and the dev server. It needs a build and the npm registry ([`tooling/registry-check/src/cli.ts`](../tooling/registry-check/src/cli.ts)).
- **`pnpm run test:installs`** runs `inkline add button` from a subfolder of a monorepo that npm, pnpm, Yarn 1, Yarn 4 or Bun installed, since each one puts the package somewhere else ([`tooling/registry-check/src/installs.ts`](../tooling/registry-check/src/installs.ts)).
- **`pnpm --filter @inkline/angular test`** loads the built `dist/` and checks that every exported component is compiled with all its inputs. It also server-renders a styled and a headless button from it, since a component Analog's plugin skips still builds ([`ui/angular/AGENTS.md`](../ui/angular/AGENTS.md)). React's and Solid's `test` check from their builds that a model's callback reports only the component's own changes.

`pnpm --filter @inkline/components dev` runs `unframework preview`, which shows every example and component on every target side by side. `pnpm --filter @inkline/components preview:build` writes the same preview as a static site, and `preview:build:<framework>` writes one framework's preview. Cloudflare Workers Builds deploys the first to the `inkline-preview` Worker and each framework's to `inkline-preview-<framework>`, so each framework has a URL of its own ([`ui/components/AGENTS.md`](../ui/components/AGENTS.md)).

## See also

- [authoring-components.md](./authoring-components.md): adding or changing a component.
- [`ui/components/AGENTS.md`](../ui/components/AGENTS.md): the package's layout and commands.
- [Unframework's documentation](https://unframework.dev/docs): the language, its targets and its tools.
