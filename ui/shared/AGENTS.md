# @inkline/shared

What Inkline's packages have to agree on. At run time, that's the page's one live region and its one stack of open dialogs. At build time, it's the settings the framework packages build with.

A project can have two sets of components in a page, Inkline's and Inkline Pro's, and each comes in its own package. With a copy of the live region in each, screen readers would get two, and a dialog opened from one package wouldn't give focus back to the other.

## Layout

- `src/announcer.ts` keeps the live region, and `src/modal.ts` does what a modal dialog does in the page. [`ui/components/AGENTS.md`](../components/AGENTS.md) explains how the components use both, under "The live region" and "The Dialog".
- `src/page.ts` holds the state of both, in one object.
- `config/` holds the build settings: [`unframework.ts`](./config/unframework.ts), [`styleframe.ts`](./config/styleframe.ts), [`oxlint.ts`](./config/oxlint.ts), and one file for each framework in `vite/`, `tsdown/` and `tsconfig/`.

## The page's state

- **All state goes in [`src/page.ts`](./src/page.ts), never in a module's own variables.** A project can install two versions of this package. Each version loads its own modules, and both read the object at `globalThis[Symbol.for("@inkline/shared")]`.
- **Call `pageState()` inside a function, never as a module loads.** A server that imports the package then keeps nothing for its next request.
- **A minor version may add a field and never changes one.** An older copy may have created the object, so read a new field as possibly missing. A change to a field takes a new key and a major version.
- **A new helper goes here when it holds state and both Inkline and Inkline Pro use it.** One without state stays in `ui/components`, and each package bundles its own copy.
- **The main entry imports no package.** An app loads it and never needs the tools `config/` does.
- **A tool `config/` imports goes in `peerDependenciesMeta` alone, as optional, never in `peerDependencies`.** pnpm reads the entry as an optional peer, so the settings load the versions of the package that uses them. npm ignores it. Listed in `peerDependencies`, the 15 tools took an app's npm install from 1 second to 19, since npm reads the metadata of each one.

The components import both modules through a `.ts` file of their own, [`announcer.ts`](../components/src/announcer/announcer.ts) and [`dialog/modal.ts`](../components/src/components/dialog/modal.ts), since Unframework refuses a package's values in a `.uf.tsx` (`UF1002`).

## The build settings

`@inkline/shared/config/*` is for Inkline's own packages, Inkline Pro's included, and **it can change in any version**, a patch included. Don't build your own project on it.

Each Vite, tsdown and Unframework file exports a function that takes the folder of the package it builds:

```ts
import { viteConfig } from "@inkline/shared/config/vite/react";

export default viteConfig(import.meta.dirname);
```

- **The paths are those of Inkline's layout:** `ui/<framework>` beside `ui/components`, and `pro/<framework>` beside `pro/components`. A tsconfig file writes them from `${configDir}`, the folder of the `tsconfig.json` that extends it.
- **A package with no `./styled` export has no look,** like Inkline Pro's. [`config/entries.ts`](./config/entries.ts) reads that from its `package.json`, so it gets one entry, no Styleframe plugin and no stylesheet.
- **A setting that names one component family stays in Inkline's own file,** like the overrides in the root [`oxlint.config.ts`](../../oxlint.config.ts) and the `include` of [`ui/astro/tsconfig.json`](../astro/tsconfig.json).
- **The tsconfig files ship from `config/tsconfig/`, at the path `extends` names.** Angular's compiler never reads a package's `exports` for them. When it can't find the file, it drops `angularCompilerOptions` with no error, and `@inkline/angular` ships compiled for one Angular version only. `test/dist.test.ts` in `ui/angular` checks for that.

## Two `exports` maps

As in [`@inkline/theme`](../theme/AGENTS.md), `exports` points at the source in the workspace, and `publishConfig.exports` at `dist/` on npm. So the builds and the component tests need no build of this package, and Node strips the types of the config files as it loads them.

## Commands

```bash
pnpm --filter @inkline/shared build   # tsdown: dist/index.mjs, dist/config/ and their declarations
pnpm --filter @inkline/shared test    # vitest run, in jsdom
pnpm run test:registry                # starts with two packed copies in one page, in Chromium (tooling/registry-check/src/copies.ts)
```
