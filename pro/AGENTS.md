# Inkline Pro

The paid components, built on the free ones in `ui/`. Their behavior ships on npm, for anyone to install, and a license key opens their look, through the registry. [ADR-015](../docs/adrs/015-pro-is-built-on-the-free-families.md) says why.

**This folder has a license of its own,** [`LICENSE`](./LICENSE), and the root one doesn't cover it. That text is a placeholder for now, so we take no pull requests here from outside the team yet, and nothing in the folder is published.

## Layout

- [`components/`](./components/) (`@inkline-pro/components`, private) has the sources, laid out as in [`ui/components`](../ui/components/AGENTS.md), whose rules hold here too. Its build runs the scripts of `ui/components` on this folder.
- `<framework>/` (`@inkline-pro/<framework>`) is one package per framework, built as its `ui/<framework>` is, with the same settings from [`ui/shared/config/`](../ui/shared/AGENTS.md). Each exports `.` and `./package.json` only.

`dist/`, `dist-registry/`, `.registry/` and `.styleframe/` are generated, so never edit them.

## Rules

- **Free code never uses Pro.** `@inkline/license-check` fails on an import of `@inkline-pro/*`, a path into `pro/` or a dependency on it from a free package. The other way is fine.
- **A Pro package has no look.** Every component it exports has `Base` in its name. `pnpm run test:packages` fails on a styled component, a recipe, a stylesheet, a style block, a `styled/` folder or a registry item anywhere in its tarball.
- **What a look needs from `headless/` goes in `functions` in the family's `family.ts`.** The package then exports it, and the item imports it from there. The item's build fails on a plain module of `headless/` that isn't listed. Set `onServer: true` when a server's render needs it, or Astro's item can't have it.
- **Import a free component from its source,** like `../../../../../../ui/components/src/components/table/styled/ITable.uf.tsx`. The build turns that into `@inkline/<framework>`. Import only components this way: Unframework refuses a plain module from outside `src/` (`UF7002`), so Pro keeps its own types.
- **Add a component as a new folder** in `components/src/components/`, under a name no free family has. No script names one, so none needs an edit.

## The Data Table

[`headless/data.ts`](./components/src/components/data-table/headless/data.ts) works out what the table shows, with no DOM in it: the search, the order, the page and the selection. The base and the look both call it.

- **Its controls appear once a script runs.** A server's page, and Astro's, has the first page of rows and nothing to press. So the page moves when the controls come in, unless the look keeps their height.
- **One voice.** The free Table says when rows come, go, load or fail. The frame, `IDataTableRootBase`, says only what a search left, so nobody hears it twice.
- **Don't read the selection in the table's own template.** Give it to `IDataTableBulkBase`. On Qwik, a slot called beside the table redraws all of it on each press, and some rows' boxes keep their old state.

## Commands

```bash
pnpm --filter @inkline-pro/components build          # every target, then the registry items in dist/registry/<framework>
pnpm --filter @inkline-pro/components test:recipes   # the item build and data.ts, after a build
pnpm --filter @inkline-pro/components test:targets   # every case on every target
pnpm --filter @inkline-pro/components visual         # every example on every target
pnpm --filter @inkline-pro/components dev            # the preview, which never exits
```
