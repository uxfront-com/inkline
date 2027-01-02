# Inkline

A UI library in seven frameworks. Each component is written once as a `.uf.tsx` file in `ui/components`, and [Unframework](https://unframework.dev) compiles it to idiomatic React, Vue 3, Svelte 5, Solid, Angular, Qwik and Astro, styled with Styleframe. Each folder in [`ui/components/src/components/`](./ui/components/src/components/) is a component family. The recipes they use live in `@inkline/theme`, and the website runs on the Open Components site shell, built from the `@uxfront/*` packages.

Inkline is one project of several in the [UXFront vision](https://raw.githubusercontent.com/uxfront-com/.github/main/VISION.md): Unframework compiles the components, Styleframe styles them, and the components aim at the Open Components standard. Read the vision before you plan, build or write docs, since it says which project owns each rule, recipe and example.

This file is the entry point for any agent or new contributor. Read it first, then the `AGENTS.md` nearest the area you're editing, which holds what's only about that package.

## Layout

The workspace globs are `apps/*`, `pro/*`, `tooling/*` and `ui/*` in [`pnpm-workspace.yaml`](./pnpm-workspace.yaml), plus a `tools/*` glob with no directory behind it.

| Path                        | Package                                                    | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Published | Build writes to                                                                                                 |
| --------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------- |
| `ui/components`             | `@inkline/components`                                      | The single source of every component: the `.uf.tsx` sources, the `*.styleframe.ts` recipes, the examples, the test cases and the build scripts                                                                                                                                                                                                                                                                                                                                                                                                                                               | No        | `dist/<target>`, `dist/registry/<target>`, `dist-registry/`, `.styleframe/`, `preview/`, `preview-<framework>/` |
| `ui/<framework>`            | `@inkline/{react,vue,svelte,solid,angular,qwik,astro}`     | One package per framework, each built from Unframework's output in `ui/components/dist/<framework>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Yes       | `ui/<framework>/dist`                                                                                           |
| `ui/theme`                  | `@inkline/theme`                                           | The Styleframe recipes the components use                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Yes       | `ui/theme/dist`                                                                                                 |
| `ui/shared`                 | `@inkline/shared`                                          | The live region and the stack of open dialogs every package in a page shares, and the build settings the `ui/*` and `pro/*` packages load                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Yes       | `ui/shared/dist`                                                                                                |
| `apps/docs`                 | `website`                                                  | The website at [inkline.io](https://inkline.io), a static Nuxt site                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | No        | `apps/docs/.output/public`                                                                                      |
| `pro/components`            | `@inkline-pro/components`                                  | The single source of Inkline Pro's components, laid out as `ui/components` is, under the license in `pro/LICENSE`                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | No        | `dist/<target>`, `dist/registry/<target>`, `dist-registry/`, `.registry/`, `.styleframe/`                       |
| `pro/<framework>`           | `@inkline-pro/{react,vue,svelte,solid,angular,qwik,astro}` | One package per framework with the behavior of Pro's components, and none of their look                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Not yet   | `pro/<framework>/dist`                                                                                          |
| `pro/endpoint`              | `@inkline-pro/endpoint`                                    | The Cloudflare Worker at `pro.inkline.io`, which serves the copied files of Pro's components to a license key, and asks Polar about each key                                                                                                                                                                                                                                                                                                                                                                                                                                                 | No        | Nothing                                                                                                         |
| `tooling/agents-check`      | `@inkline/agents-check`                                    | The test that checks the relative links in every `AGENTS.md`, `docs/` and `.github/` guide                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | No        | Nothing                                                                                                         |
| `tooling/cli`               | `inkline`                                                  | The `inkline` command: `inkline add` copies a styled component into a project, and `inkline diff` shows what differs from the installed package. Both read the paid ones of Inkline Pro with a license key                                                                                                                                                                                                                                                                                                                                                                                   | Yes       | `tooling/cli/dist`                                                                                              |
| `tooling/license-check`     | `@inkline/license-check`                                   | The test that keeps the free code apart from `pro/`, and its license on every package there                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | No        | Nothing                                                                                                         |
| `tooling/package-check`     | `@inkline/package-check`                                   | `pnpm run test:packages`: packs each framework package and checks its entries, types and server render in a fresh project, and that Inkline Pro's packages hold no look                                                                                                                                                                                                                                                                                                                                                                                                                      | No        | Nothing                                                                                                         |
| `tooling/registry-check`    | `@inkline/registry-check`                                  | `pnpm run test:registry`: loads two copies of `@inkline/shared` in one page, then adds the Button to each framework's starter app with `inkline add` and with shadcn's command, compares the two, then builds, type-checks and renders it, on Qwik it also uses the File Upload and type-checks the List, and in each app it installs Inkline Pro's package with no key and uses it, then adds Pro's Data Table from the endpoint with a license key, by both commands, and builds and uses it. `pnpm run test:installs`: runs `inkline add` in a monorepo installed by each package manager | No        | Nothing                                                                                                         |
| `tooling/release-bump`      | `@inkline/release-bump`                                    | The script that gives `inkline` at least a minor in every release. `pnpm run ci:version` runs it before `changeset version`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | No        | Nothing                                                                                                         |
| `tooling/toolchain-angular` | `@inkline/toolchain-angular`                               | Angular's compiler stack, on TypeScript 6, for Unframework's `test`, `visual` and `preview`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | No        | Nothing                                                                                                         |

Outside the workspace:

- `docs/`: the contributor guides, with `docs/adrs/` (architecture decision records: numbered, and append-only once accepted) and `docs/rfcs/`.
- `.changeset/`: the pending changesets, one markdown file per upcoming change.
- `.github/`: the CI, release and Lighthouse workflows, the issue and PR templates, and the community health files.
- `.old/`: the archived v0 codebase, with its own `CLAUDE.md`, `.github` and ESLint config. It's kept for reference only.

At runtime, the framework packages depend only on `@inkline/shared`, `@styleframe/runtime`, their framework and, on all but Astro, `@floating-ui/dom`, which places the components that float, like the Tooltip. How a `.uf.tsx` component becomes seven packages is in [docs/architecture.md](./docs/architecture.md).

## Commands

Run every command from the repository's root, where pnpm switches to the version in `packageManager`. Turbo runs `build`, `dev` and `test` in every package ([`turbo.json`](./turbo.json)), Vite and Vitest run inside each package, and oxlint and oxfmt run from the root scripts. Use the workspace's own tools through the root scripts or `pnpm exec`, not global ones.

```bash
pnpm install --frozen-lockfile   # install the workspace, and the website's postinstall runs `nuxt prepare`
pnpm --filter @inkline/components exec playwright install chromium firefox   # once: `test:targets`, `visual` and `test:registry` drive Playwright's Chromium, and `test:firefox` its Firefox
rm -rf node_modules/.vitest-cache && pnpm run ready && pnpm run check-types && pnpm --filter @inkline/components visual && pnpm --filter @inkline-pro/components visual && pnpm --filter @inkline/components preview:build && pnpm --filter website generate && pnpm --filter website test:build && pnpm --filter website check:seo   # the gate
```

The gate is everything CI runs on a pull request that your machine can run. `pnpm run ready` builds, checks, tests and then runs the components' `test:recipes`, `test:targets`, `test:firefox` and `api:check`, Inkline Pro's `test:recipes` and `test:targets`, then `test:packages`, `test:registry` and `test:installs`. The rest of the line adds what `ready` leaves out: the type check, `visual`, the eight previews and the website. A few things stay with CI:

- [`ci.yml`](./.github/workflows/ci.yml) runs on every push to `main` and every PR to `main`, so a PR to any other branch gets no CI, and the gate is the only check it has.
- CI shards the unit tests in two and uploads their coverage to Codecov. It shards the component tests in three, and the first shard also runs `test:recipes` and `test:firefox`. Inkline Pro's components have a job of their own, `Pro Components`.
- Cloudflare Workers Builds builds the full component preview (`inkline-preview`) for a PR that changes what it shows, as a check of its own ([`ui/components/AGENTS.md`](./ui/components/AGENTS.md), "Examples and the preview"). No PR gets a link to the website: CI's `Build Website` job keeps the built site as its `website-build` artifact.
- On `main`, CI also deploys: `Deploy Previews` the eight previews, and `Deploy Website` the site that `Build Website for Cloudflare` builds. All three skip on a PR.
- CI's `Build Preview` job also runs `preview:deploy --dry-run`, which checks the Worker each preview deploys to, and that the full preview can read and drive each framework's.
- A `Changes` job runs first, through the shared changes action, and the other jobs skip when a change touches only changesets, changelogs and `version` fields, like the Version Packages pull request. A change that touches only guides, like the root and `docs/` Markdown, a package's `AGENTS.md` or `README.md`, or the issue templates, runs only Build Packages, Lint and Unit Tests, and the other jobs skip. The globs that count as guides are listed in `ci.yml`, above the `Changes outside the guides` step. `CI Success` collects every job, counts a skipped one as passing, and it's the check `main` requires.
- The `Command on Windows` job runs the `inkline` command's source on Windows.
- [`lighthouse.yml`](./.github/workflows/lighthouse.yml) audits the website each night, not on PRs ([`apps/docs/AGENTS.md`](./apps/docs/AGENTS.md), "SEO and Lighthouse checks").

While you work, run the part of the gate you need:

```bash
pnpm run check        # format:check, then lint: oxfmt and oxlint
pnpm run typecheck    # builds first, then the type-aware `oxlint -A all`
pnpm run test         # every package's Vitest through Turbo, but not the component cases
pnpm run test:packages [framework...]   # packs each framework package and checks it in a fresh project, and that Pro's hold no look, after a build. It needs the npm registry
pnpm run test:registry [framework...]   # adds the Button to each framework's starter app with `inkline add` and shadcn's command, and renders it, on Qwik uses the File Upload and type-checks the List, installs and uses Pro's package, and adds Pro's Data Table from a local endpoint with a key, after a build. It needs the npm registry
pnpm run test:installs                  # runs `inkline add` in a monorepo installed by npm, pnpm, Yarn 1, Yarn 4 and Bun, after a build. It needs the npm registry
pnpm --filter @inkline/components test:recipes   # src/recipes.ts, .styleframe/, the barrel split, the API report, the registry items, the split of the component tests over shards, no inline style in an example and an anatomy example for each styled component
pnpm --filter @inkline/components build          # Unframework's output for every target, in ui/components/dist/<target>, and the registry items in dist/registry/<target>
pnpm --filter website generate && pnpm --filter website test:build && pnpm --filter website check:seo   # the website, as CI's Build Website runs it
```

The same commands of `@inkline-pro/components` are in [`pro/AGENTS.md`](./pro/AGENTS.md). One family's cases, one target and the previews of one framework are in [`ui/components/AGENTS.md`](./ui/components/AGENTS.md).

These never exit, so start them only in a terminal of their own:

```bash
pnpm run dev                             # the website (`turbo run dev --filter=website`)
pnpm --filter @inkline/components dev    # `unframework preview`: every example on every target
```

What catches people out:

- **Never run `tsc` from the root.** There's no root TypeScript install, so `npx tsc` resolves an unrelated package from npm. Run `pnpm run typecheck`, which builds first, because package types resolve through each package's `exports` into `dist/` ([docs/contributing.md](./docs/contributing.md), "Type-checking on its own").
- **A second full `test:targets` run in one checkout fails** about 130 server-render cases on React and Solid, with "Cannot find module '/\_unframework/react/cx.ts'". Vitest's cache in `node_modules/.vitest-cache` goes stale between runs, so delete it before each full run, as the gate does. CI starts without one.
- **A checkout inside another repository** makes oxlint and oxfmt pick up the outer repository's configs and versions.
- **There's no pre-commit hook**, so run `pnpm run check` before you commit.

## Rules

- **Inkline is a UI library only.** The port to Unframework has landed ([ADR-012](./docs/adrs/012-components-compile-with-unframework.md)), so Inkline has no compiler of its own. Compiler work, like a new target, a macro, a diagnostic, a fix to the emitted output or a benchmark, goes to Unframework as a request of its own, even when an Inkline component needs it. Never patch Unframework's output here: a target difference is a failing test, so fix the source, or raise the difference in Unframework when the source is right. The old compiler pages stay parked in `apps/docs/content/_compiler/`, since the website presents a UI library.
- **Edit components only in `ui/components/src/components/`, and Inkline Pro's in `pro/components/src/components/`.** Every framework package is generated from there, so an edit anywhere else is lost on the next build.
- **Free code never uses Pro.** `pro/` has a license of its own, and `@inkline/license-check` fails when a free package reaches into it ([`pro/AGENTS.md`](./pro/AGENTS.md)).
- **Never hand-edit generated output**, since the command that writes it overwrites your edit on the next run. Git ignores all of it but `ui/components/src/recipes.ts`, which is committed, and `test:recipes` checks that it's current. Never commit `logs/` either. Each of these comes from one command:

  | Generated                                                                                                                                | Written by                                                           |
  | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
  | `ui/components/dist/`, `ui/components/.styleframe/`                                                                                      | `pnpm --filter @inkline/components build`                            |
  | `ui/components/dist-registry/`, `ui/components/dist/registry/`                                                                           | `pnpm --filter @inkline/components registry`, which `build` runs too |
  | `pro/components/dist/`, `pro/components/dist-registry/`, `pro/components/.registry/`, `pro/components/.styleframe/`                      | `pnpm --filter @inkline-pro/components build`                        |
  | `apps/docs/public/r/`                                                                                                                    | `pnpm --filter website registry`, which `generate` runs              |
  | `ui/components/src/recipes.ts`                                                                                                           | `node scripts/recipes.ts` in `ui/components`                         |
  | `ui/components/preview/`, `ui/components/preview-<framework>/`                                                                           | `preview:build` there, or `preview:build:<framework>` for one        |
  | `ui/<framework>/dist/`, `ui/<framework>/.styleframe/`, `pro/<framework>/dist/`, `ui/theme/dist/`, `ui/shared/dist/`, `tooling/cli/dist/` | `pnpm run build`                                                     |
  | `coverage/`                                                                                                                              | `pnpm run test -- --coverage`                                        |

- **Never touch `.old/`**, and leave it out of searches. It's the v0 codebase, kept for reference only.
- **Shared versions come from the `catalog:`** in `pnpm-workspace.yaml`, so follow the manifest you edit. TypeScript is on 7, with a `catalog:ts6` holdout for `ui/vue`, `ui/angular`, `tooling/toolchain-angular` and `apps/docs`, whose Vue and Angular compilers still need TypeScript 6's API (the comment in `pnpm-workspace.yaml` says why). Styleframe (`styleframe` and `@styleframe/*`) and the `@uxfront/*` packages are ranged in the same `catalog:`.
- **Tests are colocated** as `<file>.test.ts`, never in a `tests/` folder, with two exceptions: the component cases in `ui/components/test/<family>/<case>/` and `pro/components/test/<family>/<case>/`, since Unframework compiles every `.uf.tsx` under `src/`, and each framework package's API report in `ui/<framework>/test/api.json`.
- **Keep the docs true.** A change to public API, the build flow, the conventions or the layout updates the `AGENTS.md` and `docs/*.md` it affects in the same PR ([docs/maintenance.md](./docs/maintenance.md)), and `@inkline/agents-check` fails on a dead link.
- **Never weaken the supply-chain guard or the Styleframe licence check.** pnpm 11 rejects versions under 24 hours old (`minimumReleaseAge`), so add no casual or unexplained `minimumReleaseAgeExclude` or `allowBuilds` entries. A missing Styleframe licence key injects a CSS watermark and doesn't fail the build.

## Things that change together

Each of these changes in one PR, and two PRs that touch the same one collide:

- **One component family:** its sources under `ui/components/src/components/<family>/`, its cases under `ui/components/test/<family>/`, its examples and its docs pages.
- **The API reports:** a new component or an API change rewrites every `ui/<framework>/test/api.json`, all seven of them.
- **The expectations** under `ui/components/test/<family>/<case>/__expected__/`: what every target is held to, rewritten only with `test:targets --update`.
- **Example names:** the website embeds each example by name (`::inkline-example{example="button/ButtonVariants"}` in `apps/docs/content/docs/**`), so renaming an `examples/<Example>.example.uf.tsx` updates those pages in the same PR.
- **The website's navigation:** the `<NN>.` numbering under `apps/docs/content/docs/`, each section's `.navigation.yml`, each component's `category` with `apps/docs/app/data/categories.ts`, and `apps/docs/app/app.config.ts`.
- **ADR and RFC numbers:** the indexes in `docs/adrs/README.md` and `docs/rfcs/README.md`.
- **Dependencies:** `pnpm-workspace.yaml` (the `catalog:` and the Styleframe ranges) and `pnpm-lock.yaml`.

For which doc to update when something else changes, see [docs/maintenance.md](./docs/maintenance.md), "Cross-references".

## Releases

A merge to `main` runs [`changesets.yml`](./.github/workflows/changesets.yml), which calls the shared release workflow in `uxfront-com/.github` with npm trusted publishing. While changesets are pending, it opens or updates the "chore: update versions" PR. Merging that PR publishes every package whose version isn't on npm yet, then tags and releases it. So far, npm holds only `0.0.0` placeholders of the `@inkline/*` packages, none yet of `@inkline/shared`, and `inkline` 2.6.1, the old Vue command that `tooling/cli` replaces at 3.0.0. [docs/release-process.md](./docs/release-process.md) has the whole flow.

- **Never rename `changesets.yml`.** The trusted publisher names the file, so a renamed one fails the publish with a misleading E404.
- **A change to a published package needs a changeset**, written to `.changeset/`. A component change needs one for each affected `@inkline/<framework>`, or `@inkline-pro/<framework>` for a Pro one, since it ships through them, and a recipe change one for `@inkline/theme` as well. `@inkline/components`, `website`, `@inkline-pro/components` and `@inkline-pro/endpoint` are on the ignore list in `.changeset/config.json`, and a change to the docs alone needs none.
- **Every release moves `inkline` by at least a minor,** so its version names the release. When a pending changeset bumps a public package, [`tooling/release-bump`](./tooling/release-bump/src/cli.ts) adds the changeset for `inkline`: a `major` when any of them is a major, and a `minor` otherwise. So add one for `inkline` only when the command itself changes.
- **New API is a `minor`.** A removed export or subpath, or a renamed prop or axis, is breaking: it needs the maintainer's approval and a migration note.
- **Only the maintainer merges the versions PR**, so only they release.

The website deploys to Vercel and Cloudflare Workers ([`apps/docs/AGENTS.md`](./apps/docs/AGENTS.md), "Deploy"), and the component previews to Cloudflare Workers. CI deploys both to Cloudflare on each push to `main` that changes more than guides ([`ui/components/AGENTS.md`](./ui/components/AGENTS.md), "Examples and the preview").

## Commits and pull requests

- **Commits are Conventional Commits** with a scope: `components`, `theme`, `cli`, `website`, `ci`, `deps`, `release` or `adrs`, or a framework's name (`react`, `vue`, `svelte`, `solid`, `angular`, `qwik` or `astro`) for a change to one framework package. The old `storybook`, `e2e`, `compiler`, `core` and `skills` scopes are gone with their code. Types and examples are in [docs/conventions.md](./docs/conventions.md), "Commit messages".
- **PRs merge by squash**, so the PR title becomes the commit.
- **The PR body follows the [template](./.github/pull_request_template.md)**: Summary, Related issues, Type of change, Test plan and Checklist. A PR that rewrites `__expected__/` files with `--update` says why.
- **`main` requires `CI Success`** and one code-owner approval, given after the last push.
- **One deploy check runs beside CI:** `Workers Builds: inkline-preview`, on a PR that changes what the previews show. It isn't required, and a red one is a failed build of that Worker.

## Where to look next

Read the `AGENTS.md` nearest the file you're editing:

| Guide                                                                                  | When to read it                                                                                               |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`ui/components/AGENTS.md`](./ui/components/AGENTS.md)                                 | Any component work: the layout, one family's checks, the preview and the pitfalls                             |
| [`ui/react/AGENTS.md`](./ui/react/AGENTS.md) and the six siblings in `ui/<framework>/` | What one framework package ships, and how it builds and previews                                              |
| [`ui/theme/AGENTS.md`](./ui/theme/AGENTS.md)                                           | The Styleframe recipes the components use                                                                     |
| [`ui/shared/AGENTS.md`](./ui/shared/AGENTS.md)                                         | State the whole page shares, and a change to a build setting: Vite, tsdown, TypeScript, Unframework or oxlint |
| [`pro/AGENTS.md`](./pro/AGENTS.md)                                                     | Inkline Pro: its license, what its packages may hold, its components and its endpoint                         |
| [`tooling/cli/AGENTS.md`](./tooling/cli/AGENTS.md)                                     | The `inkline` command: its rules, its tests and the two checks that run it                                    |
| [`apps/docs/AGENTS.md`](./apps/docs/AGENTS.md)                                         | The website: content, examples, the build, the checks and the deploy                                          |
| [`tooling/toolchain-angular/AGENTS.md`](./tooling/toolchain-angular/AGENTS.md)         | Angular's compiler stack, on TypeScript 6, for `unframework test`, `visual` and `preview`                     |

Then the guide for the topic:

| Guide                                                          | When to read it                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------- |
| [docs/architecture.md](./docs/architecture.md)                 | How a `.uf.tsx` component becomes seven framework packages          |
| [docs/authoring-components.md](./docs/authoring-components.md) | Before you add or change a component                                |
| [docs/conventions.md](./docs/conventions.md)                   | Code, file, test and commit conventions                             |
| [docs/contributing.md](./docs/contributing.md)                 | The dev loops, the type check and what CI runs                      |
| [docs/release-process.md](./docs/release-process.md)           | Changesets, versioning and the npm publish flow                     |
| [docs/maintenance.md](./docs/maintenance.md)                   | How the docs stay true, and which doc a change updates              |
| [docs/scope.md](./docs/scope.md)                               | What Inkline ships, and what it leaves to the projects it builds on |
| [docs/adrs/README.md](./docs/adrs/README.md)                   | Why the codebase is the way it is: the decision records             |
| [docs/rfcs/README.md](./docs/rfcs/README.md)                   | Proposals argued in writing before they're built                    |

Where the docs and the source disagree, the source is newer.
