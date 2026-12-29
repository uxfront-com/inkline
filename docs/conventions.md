# Conventions

These are the conventions the whole repository follows for code, tests, files and commits. Most of them live in a config file, and this page points you to that file instead of copying what it says, so when you're in doubt, trust the file over this page.

## Tooling

Each concern has one tool, set up in one place:

| Concern                 | Tool                      | Configured in                                                                                                                                                         |
| ----------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package manager         | pnpm 11.x                 | [`package.json`](../package.json) `packageManager` field                                                                                                              |
| Node runtime            | Node 24 or later          | [`package.json`](../package.json) `engines.node`                                                                                                                      |
| Workspace layout        | pnpm workspaces           | [`pnpm-workspace.yaml`](../pnpm-workspace.yaml)                                                                                                                       |
| Task runner             | Turbo                     | root [`turbo.json`](../turbo.json)                                                                                                                                    |
| Build / dev / test      | Vite, Vitest, tsdown      | [`ui/shared/config/`](../ui/shared/config/), which each package's `vite.config.ts` and `tsdown.config.ts` load                                                        |
| Linter                  | OXLint (`pnpm run lint`)  | root [`oxlint.config.ts`](../oxlint.config.ts), over [`ui/shared/config/oxlint.ts`](../ui/shared/config/oxlint.ts), which extends `@uxfront/oxlint-config/vue`        |
| Formatter               | Oxfmt (`pnpm run format`) | root [`oxfmt.config.ts`](../oxfmt.config.ts), which spreads `@uxfront/oxfmt-config`                                                                                   |
| Type checker            | `pnpm run typecheck`      | root [`tsconfig.json`](../tsconfig.json) and each package's own, over [`ui/shared/config/tsconfig/`](../ui/shared/config/tsconfig/), never a bare `tsc` from the root |
| Test runner             | Vitest                    | per-package `vite.config.ts` `test` section                                                                                                                           |
| Versioning / publishing | Changesets                | [`.changeset/config.json`](../.changeset/config.json), as [release-process.md](./release-process.md) explains                                                         |
| Component previews      | `unframework preview`     | [`ui/shared/config/unframework.ts`](../ui/shared/config/unframework.ts)                                                                                               |

We don't use ESLint or Prettier. Some framework plugins, for Vue, Svelte, Angular, Astro, Solid and Qwik, ship ESLint configs as transitive dependencies, and we never run them.

## Workspace layout

```
tooling/   the `inkline` command (tooling/cli), docs link check, the checks of the packages and the registry items, Angular's toolchain for Unframework's tools
ui/        single-source components + 7 generated framework packages, their recipes and what they share
apps/      docs website
```

[`pnpm-workspace.yaml`](../pnpm-workspace.yaml) holds the full list of globs, and the root [AGENTS.md](../AGENTS.md) explains what each folder is. The globs also hold a `tools/*` slot, with no packages in it today.

## File naming

Each file pattern has one meaning:

| Pattern          | Where                                 | Meaning                                                                                                                                                                                                                                                                         |
| ---------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `*.uf.tsx`       | `ui/components/src/components/**`     | Authored Inkline component. Unframework compiles it to all seven framework targets.                                                                                                                                                                                             |
| `*.test.ts`      | colocated next to source              | Test for the adjacent module, run by Vitest, or by `node --test` in `ui/components/scripts/`. Tests never live in a separate `tests/` directory, except the component cases in `ui/components/test/` and the tests of each framework package's build in `ui/<framework>/test/`. |
| `*.test.ts`      | `ui/components/test/<family>/<case>/` | A component case's spec, through `@unframework.dev/testing`. `test:targets` runs it on every target.                                                                                                                                                                            |
| `__snapshots__/` | colocated                             | Vitest snapshot files.                                                                                                                                                                                                                                                          |
| `dist/`          | `ui/<framework>/dist/`                | **Auto-generated**: the package's library build of Unframework's output in `ui/components/dist/<framework>/`. Never hand-edit.                                                                                                                                                  |
| `.styleframe/`   | `ui/<framework>/.styleframe/`         | **Auto-generated** style artifacts. Never hand-edit.                                                                                                                                                                                                                            |
| `dist/`          | per-package                           | Build output. Never hand-edit.                                                                                                                                                                                                                                                  |

## Test layout

Tests live next to their source as `<file>.test.ts`. For example:

- [`ui/components/scripts/recipes.test.ts`](../ui/components/scripts/recipes.test.ts) sits beside `recipes.ts`.
- [`ui/components/scripts/barrels.test.ts`](../ui/components/scripts/barrels.test.ts) sits beside `barrels.ts`.

You run every test with `pnpm run test` from the repository's root, and one package's tests with `pnpm --filter <pkg> test`, which runs `vitest run`. Coverage comes from `@vitest/coverage-v8`.

**Exception: the component tests.** `ui/components` runs its tests with Unframework, which runs Vitest in Chromium on every target. Each component's case is a directory under [`ui/components/test/`](../ui/components/test/), with its spec, a harness parent and its expectations, and you run them with `test:targets`, not with `test`. [`ui/components/AGENTS.md`](../ui/components/AGENTS.md) has the commands, and `test:firefox`, which runs a few of them in Firefox too.

**Exception: the framework packages.** Each framework package keeps its API report (`test/api.json`) and the tests of its build in [`ui/<framework>/test/`](../ui/react/test/), since they test the package's build, not one module. `pnpm --filter @inkline/components api:check` checks the reports. See [`ui/react/AGENTS.md`](../ui/react/AGENTS.md).

## Code style

The code follows five rules:

- You write TypeScript everywhere, and there's no JavaScript source.
- Oxfmt has the last word on formatting, so don't set up editor formatters that disagree with it. Run `pnpm run format` before you commit, since CI's Lint job runs `pnpm run format:check`.
- The lint config in [`oxlint.config.ts`](../oxlint.config.ts) adds what names a component family or the website to [`ui/shared/config/oxlint.ts`](../ui/shared/config/oxlint.ts). That one extends `@uxfront/oxlint-config/vue`, the config the other UXFront repositories share, and sets `typeAware: true, typeCheck: true`. Each rule it turns off has its reason in a comment above it. A lint failure fails CI.
- Keep `console.log` out of shipped code, since the linter flags it as an error.
- Public APIs are typed explicitly at the boundary, with no inferred return types on exported functions.

## Commit messages

Commits are Conventional Commits, with the name of the package they change as the scope. The format is:

```
<type>(<scope>): <subject>
```

| Type       | Use                                               |
| ---------- | ------------------------------------------------- |
| `feat`     | New user-facing capability or public API addition |
| `fix`      | Bug fix                                           |
| `refactor` | Internal restructure with no behavior change      |
| `docs`     | Documentation only                                |
| `test`     | Test additions or changes only                    |
| `chore`    | Tooling, configs, dependencies                    |
| `ci`       | CI workflow changes                               |

The scopes are `components`, `theme`, `cli` (the `inkline` command), `website`, `ci`, `deps`, `release` and `adrs`, or a framework's name (`react`, `vue`, `svelte`, `solid`, `angular`, `qwik` or `astro`) for a change to one framework package. The root [`AGENTS.md`](../AGENTS.md), "Commits and pull requests", holds the same list.

Here are a few from the history to follow:

- `fix(components): write styleframe's type declarations in the build`
- `feat(ci): expand CI workflow with granular jobs and app builds`
- `docs(website): merge the button recipe page into the button page`

## Changesets

Any change to a published package's behavior, API or types **needs a changeset**. Add one with `pnpm changeset` before you open a PR. You'll find the whole flow in [release-process.md](./release-process.md), along with the packages that aren't published.

## Archived code

`.old/` holds the v0 codebase, kept for reference only, so don't link to it from the docs, import from it or edit it.

## See also

- [contributing.md](./contributing.md): the dev workflow.
- [maintenance.md](./maintenance.md): how we keep these conventions written down and current.
