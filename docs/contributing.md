# Contributing

This guide takes you from a fresh clone to a pull request that's ready for review. It covers the setup, the loops you'll work in, what to run before you open a PR and what CI checks once you do.

## Prerequisites

You'll need three things:

- Node 24 or later, which `engines.node` in [`package.json`](../package.json) asks for.
- pnpm 11, the version `packageManager` in [`package.json`](../package.json) names.
- A POSIX-like shell, like bash or zsh.

## Setup

```bash
git clone <repo>
cd inkline
pnpm install
```

pnpm switches to the version `packageManager` names in the root [`package.json`](../package.json). If something looks wrong with the toolchain, like the Node version, the lockfile or the package manager, include the output of `node --version` and `pnpm --version` when you ask for help.

### Build once before you trust your editor

Run a build right after you install, before you open anything:

```bash
pnpm run build
```

Skip it, and your editor shows a freshly cloned tree in red. That's several hundred errors, led by:

```
error TS2307: Cannot find module 'virtual:styleframe' or its corresponding type declarations.
```

and followed by a long run of `TS2339` and `TS7026` errors on the props of every styled component.

That's expected, and your install isn't broken. Much of Inkline's type surface is generated, not checked in. Workspace packages resolve each other through their built `dist/*.d.ts`. The Styleframe Vite plugin writes each package's `.styleframe/` declarations, including the `virtual:styleframe` module every styled component imports its recipe props from.

Neither exists until a build writes it, and Git ignores both. One `pnpm run build` clears all of it. You'll need the same build after `pnpm run clean`, and after you switch to a branch that adds a package or a recipe.

### Make `git blame` skip the reformat

The whole repository was reformatted with the shared `@uxfront/oxfmt-config` in one commit, and [`.git-blame-ignore-revs`](../.git-blame-ignore-revs) lists it. GitHub's blame view already skips it. To make your local `git blame` skip it too, run this once in your clone:

```bash
git config blame.ignoreRevsFile .git-blame-ignore-revs
```

## Dev loops

Each loop is one command, run from the repository's root:

| Goal                                        | Command                                           | Notes                                                                                                                                                                                |
| ------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Run the docs website                        | `pnpm run dev` (`turbo run dev --filter=website`) | `nuxt dev`: the website at `http://localhost:3000`, Nuxt's default port, reloading as you edit.                                                                                      |
| Develop components against all 7 frameworks | `pnpm --filter @inkline/components dev`           | `unframework preview`: every example and component on every target, side by side. See [ui/components/AGENTS.md](../ui/components/AGENTS.md).                                         |
| Test components on all 7 frameworks         | `pnpm --filter @inkline/components test:targets`  | `unframework test`, in Chromium and in a server render. Install Chromium once with `pnpm --filter @inkline/components exec playwright install chromium`.                             |
| Test what Firefox does differently          | `pnpm --filter @inkline/components test:firefox`  | The Toggle Group's reset tests, in Firefox, on every framework but Astro. Install Firefox once with `pnpm --filter @inkline/components exec playwright install firefox`.             |
| Visually compare all 7 frameworks           | `pnpm --filter @inkline/components visual`        | `unframework visual`: every example on every target, compared with the reference.                                                                                                    |
| Build the component preview                 | `pnpm --filter @inkline/components preview:build` | One static site per framework in `ui/components/preview-<framework>/`, then all seven combined in `ui/components/preview/`. `preview:build:<framework>` builds one framework's only. |
| Work inside one package                     | `pnpm --filter <pkg> run <script>`                | Each package lists its scripts in its `package.json`. The framework packages build with Vite, and every `test` script runs `vitest run`.                                             |

The root's full list of commands is `scripts` in [`package.json`](../package.json). Turbo runs each package's `build`, `dev` and `test` in dependency order and caches them, as [`turbo.json`](../turbo.json) sets.

## Before opening a PR

Run the gate from the repository's root. It's the line in the root [`AGENTS.md`](../AGENTS.md), "Commands", that ends with `# the gate`. It runs everything CI runs on a PR that your machine can run, and its core is:

```bash
pnpm run ready
```

That runs `pnpm run build && pnpm run check && pnpm run test`, then four of the components' checks. `test:recipes` comes first, then `test:targets`, which runs every case on every target, in Chromium and in a server render. Next is `test:firefox`, which runs the Toggle Group's reset tests in Firefox. Then `api:check` compares each framework package's API with its `test/api.json`. Inkline Pro's `test:recipes` and `test:targets` follow.

Then `pnpm run test:packages` packs each framework package, installs it into a fresh project and checks its entries, its types and a server render. It also checks that Inkline Pro's packages hold no look. Next is `pnpm run test:registry`, which adds the Button to each framework's starter app with `inkline add` and with shadcn's command, compares the two, then builds, type-checks and renders the app, on Qwik uses the File Upload there and type-checks the List, and installs and uses Inkline Pro's package with no key. Last is `pnpm run test:installs`, which runs `inkline add` in a monorepo installed by each package manager. All three need the npm registry.

The rest of the gate adds the type check, `visual` for both folders of components, the eight previews and the website, which CI also runs. `pnpm run check` covers formatting with Oxfmt and linting with OXLint, which also type-checks through `tsrs`. `test:targets` and `test:registry` need Playwright's Chromium, and `test:firefox` needs its Firefox. Install both once with `pnpm --filter @inkline/components exec playwright install chromium firefox`.

When you need only part of the gate while you work, run `pnpm run check`, `pnpm run lint`, `pnpm run format:check`, `pnpm run check-types` or `pnpm run test` on its own. CI runs the same commands, as "Continuous integration" below lists.

### Type-checking on its own

```bash
pnpm run typecheck
```

That's the one supported way to type-check on your machine. Two rules stand behind it:

- **The build isn't optional.** Package types resolve through each package's `exports` into `dist/`. So a check without a build type-checks the code as it was _before_ your change, and reports **success**. That really happened, and it's why this script exists. `pnpm run typecheck` builds first, and Turbo caches the build, so it costs little when nothing changed. CI runs `check-types` alone, on the build the same run just made, which can't be stale.
- **`tsc` from the repository's root isn't the gate, and isn't even TypeScript.** There's no root TypeScript install, so `npx tsc` reaches past the repository and resolves an unrelated `tsc` package from npm. It exits non-zero, so nobody can mistake it for a pass. Its message is about npx, not your code, so ignore it and run the script above.

To run the real compiler on a single package, run `tsrs`, the Rust port of TypeScript 7, against that package's tsconfig: `pnpm -C <pkg> exec tsrs --noEmit --fast`.

## Continuous integration

Three workflows live in [`.github/workflows/`](../.github/workflows/):

- [`ci.yml`](../.github/workflows/ci.yml) runs on every push to `main`, every PR to `main` and every merge group of a merge queue. Its jobs are listed below.
- [`changesets.yml`](../.github/workflows/changesets.yml) runs on every push to `main`. It uses `changesets/action` to keep a "chore: update versions" PR up to date. See [release-process.md](./release-process.md).
- [`lighthouse.yml`](../.github/workflows/lighthouse.yml) runs Lighthouse CI on the docs site each night, through the shared workflow in `uxfront-com/.github`, and only when `main` has moved since the last audit. A PR that changes it runs it once. You can run it by hand from the Actions tab at any time. See [`apps/docs/AGENTS.md`](../apps/docs/AGENTS.md).

In `ci.yml`, a `changes` job runs first, through the shared changes action. The other jobs skip when it finds that a change touches only changesets, changelogs and `version` fields, like the Version Packages PR. Its second output, `code`, is also `false` when a change touches only guides, so `build` runs, and the lint, formatting and unit tests in `checks`. The other steps of `checks` skip, and so do `build-website`, `registry-checks`, `command-windows`, `component-tests`, `visual`, `pro-components`, `build-preview` and the three jobs that deploy.

The guides are the Markdown at the root, in `docs/` and in the agents' folders, the issue templates and README logos under `.github/`, and the `AGENTS.md` and `README.md` of each package under `apps/`, `ui/`, `pro/` and `tooling/`. Their globs are listed in `ci.yml`, above the `Changes outside the guides` step. A run you start by hand (`workflow_dispatch`) runs every job.

The rest of `ci.yml` is parallel jobs:

- `build`: every package but the website.
- `build-website`: the three packages the site needs, then the site and its checks.
- `checks`: what reads the build and takes a minute or two each, one step for each. They're the lint, the formatting, `check-types`, the components' `api:check`, `pnpm run test:packages`, which packs every framework package, checks it in a fresh project and checks Inkline Pro's for any look, and the unit tests with their coverage. A step runs when one before it fails, so one run shows every failure.
- `registry-checks`: `pnpm run test:registry`, two copies of `@inkline/shared` loaded in one page, then the Button added to each framework's starter app by `inkline add` and by shadcn's command, and rendered there, the File Upload used and the List type-checked in Qwik's, and Inkline Pro's package installed and used in each. Then `pnpm run test:installs`, `inkline add` with each package manager. It builds the command itself, since the build's artifacts hold only `ui/` and `pro/`.
- `command-windows`: `inkline add button` and `inkline diff button` on Windows, from the command's source.
- `component-tests`: the components' `test:targets`, every case on every target, split over six shards that run side by side, by the seconds each case takes. A case stays whole, with all its targets in one shard, because each target's screenshot is compared with the reference target's from the same run. The first shard also runs `test:recipes` and `test:firefox`.
- `visual`: `unframework visual`, every example on every target, over three jobs of two targets each. Each job also captures the reference target, and compares its own two with it.
- `pro-components`: Inkline Pro's registry items, `test:recipes`, `test:targets` and `visual`.
- `build-preview`: the components' build, then `preview:build`, which builds each target once and combines the seven by path into the full preview, so it shows the pull request's own components. Then `preview:deploy --dry-run` checks the Worker each of the eight sites deploys to, and that each framework's site lets the full preview read its index and change its props, since production composes the full preview by URL. The job keeps the full preview as its `preview` artifact.
- `build-website-cloudflare`, `deploy-previews` and `deploy-website`, on `main` only: the first builds the website as Cloudflare serves it, and the other two deploy the previews and the website. They wait for their own build, not for the tests, and skip when a newer push has already deployed. See [`ui/components/AGENTS.md`](../ui/components/AGENTS.md) and [`apps/docs/AGENTS.md`](../apps/docs/AGENTS.md).

`checks`, `registry-checks` and `command-windows` depend on `build` and reuse its artifacts. `component-tests`, `visual`, `pro-components` and `build-preview` compile the components from source.

`build` and `build-website` build through Turbo, and first restore the builds `main` saved. A package whose inputs match one of those isn't built again, and the run's summary lists it. Only a push to `main` saves builds, and it restores none, so `main` builds every package afresh. When a build starts to read a file outside its own package and its dependencies, add the file to `globalDependencies` in [`turbo.json`](../turbo.json), or CI restores a build that's out of date ([ADR-017](./adrs/017-ci-builds-once-and-reuses-mains-builds.md)).

`registry-checks`, `component-tests`, `visual` and `pro-components` run in Playwright's image, which has the browsers and their system packages. Its tag in `ci.yml` is the version of `playwright` in the lockfile, and `test:recipes` fails when the two differ.

A final `ci-success` job collects the status of every job but the three that deploy. It fails when any of them fails or is canceled, and counts a skipped one as passing. A new push to the same ref cancels a PR's run, and runs on `main` are never canceled: each push there runs at once, beside the others. So a PR commit that a newer push replaces shows a red `CI Success`, and that's expected: branch protection reads only the head commit.

CI uses Node 24. If your tests pass locally and fail in CI, start by comparing your Node version with [`.node-version`](../.node-version), which CI's shared setup action reads.

## Changesets

Any change to a published package's behavior, public API, types or generated output **must** include a changeset:

```bash
pnpm changeset
```

Pick the packages it affects and a bump level (`patch`, `minor` or `major`), and write a one-sentence description of the change. The CLI writes a markdown file in [`.changeset/`](../.changeset/). Commit it with your code change.

The packages left out of publishing are listed in `ignore` in [`.changeset/config.json`](../.changeset/config.json): today, `website` and `@inkline/components`. Internal packages, like `@inkline/components` and `@inkline/agents-check`, are also marked `private` in their `package.json`.

The whole release flow is in [release-process.md](./release-process.md).

## Pull requests

Opening a PR fills in the [pull request template](../.github/pull_request_template.md), and [`CODEOWNERS`](../.github/CODEOWNERS) requests a review. Keep each PR to one change, include a changeset when one applies and check that the gate passes locally. Write the commit message as [conventions.md](./conventions.md), "Commit messages", shows.

If your change touches public API, the build flow, the repository's conventions or its directory structure, **also update the `AGENTS.md` and `docs/*.md` files it affects**. [maintenance.md](./maintenance.md) says which changes count.

## Bug reports and issues

Open an issue from the [issue chooser](https://github.com/uxfront-com/inkline/issues/new/choose). The **Bug report** and **Feature request** forms ask for everything we need:

- A minimal reproduction: the component, its props and the steps that trigger the bug.
- The Inkline version (`pnpm list "@inkline/*"`).
- `node --version` and `pnpm --version`, if the issue looks related to the tooling.
- What you expected, and what happened.

For "how do I…" questions and open-ended ideas, use [GitHub Discussions](https://github.com/uxfront-com/inkline/discussions) instead.

## See also

- [conventions.md](./conventions.md): the code, file and commit conventions.
- [release-process.md](./release-process.md): versioning and publishing.
- [maintenance.md](./maintenance.md): how we keep the docs current.
