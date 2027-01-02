# Release process

A release is how your change reaches the people who install Inkline from npm. Inkline versions and publishes its packages with [Changesets](https://github.com/changesets/changesets), and this page walks through the whole flow, from the changeset in your PR to the package on npm.

## What gets published

The packages in `ui/*` are published to npm under the `@inkline/` scope, Inkline Pro's framework packages in [`pro/`](../pro/AGENTS.md) under `@inkline-pro/`, and the command in [`tooling/cli`](../tooling/cli/AGENTS.md) as `inkline`. Two kinds of packages aren't published:

- Packages with `"private": true` in their `package.json`, like `@inkline/components`. The `apps/*` packages are private, and so is every `tooling/*` package but `tooling/cli`.
- Packages listed in `ignore` in [`.changeset/config.json`](../.changeset/config.json), which today are `website`, `@inkline/components`, `@inkline-pro/components` and `@inkline-pro/endpoint`.

A changeset releases Inkline Pro's packages as it does the free ones, under the license in [`pro/LICENSE`](../pro/LICENSE). Upload a release's items to the endpoint before you merge its versions PR, as [the endpoint's README](../pro/endpoint/README.md#upload-a-release) says, so a package never comes out before its look.

Changesets versions private packages too, and never tags them in Git (`privatePackages` in the same file), as Changesets 2 did. Access is `public`, set in [`.changeset/config.json`](../.changeset/config.json) as well.

The framework packages (`@inkline/react`, `@inkline/vue`, …) hold generated code, so releasing them releases the latest compilation of `@inkline/components`. There's no separate step that publishes the source.

## Adding a changeset

Add a changeset whenever your change affects a published package's behavior, public API or types:

```bash
pnpm changeset
```

The CLI asks you to:

1. Select the packages it affects.
2. Pick a bump level for each package: `patch` for fixes, `minor` for new features that add to what's there and `major` for breaking changes.
3. Write a short summary for the changelog.

It writes a markdown file in [`.changeset/`](../.changeset/), which you commit with your code change. The summary is what appears in `CHANGELOG.md`, so write it for the people who install the package, not for the diff.

An internal refactor that doesn't change behavior, public API or generated output needs no changeset.

## Release flow

The release runs in two phases, through [`.github/workflows/changesets.yml`](../.github/workflows/changesets.yml).

### Phase A: collect changesets

On every push to `main`, `changesets.yml` calls the shared release workflow, [`release.yml` in `uxfront-com/.github`](https://github.com/uxfront-com/.github/blob/main/.github/workflows/release.yml), pinned to a commit SHA. While changesets are pending, its version job runs [`changesets/action`](https://github.com/changesets/action), which opens or updates a PR titled `chore: update versions`. It versions the packages with `pnpm run ci:version`. That PR:

- Gives `inkline` at least a minor, as [The version of `inkline`](#the-version-of-inkline) says.
- Applies every pending `.changeset/*.md` file to the `package.json` versions.
- Updates the internal `@inkline/*` dependencies, as `updateInternalDependencies: "patch"` sets.
- Updates each package's `CHANGELOG.md`.
- Deletes the changeset files it used.

The PR keeps collecting changes until a maintainer is ready to release.

### Phase B: publish

Merging the `chore: update versions` PR runs the workflow again. This time it finds no pending changesets, and versions that aren't on npm yet, so the shared workflow runs two jobs:

- **Pack** runs `pnpm run ci:prepublish` and packs each package to publish, with read-only access, so nothing the build runs ever sees the npm credential.
- **Publish** publishes those tarballs, then pushes a Git tag and a GitHub release for each package.

Publishing uses npm [trusted publishing](https://docs.npmjs.com/trusted-publishers), so the workflow holds no `NPM_TOKEN`. The publish job trades GitHub's OIDC token for a short-lived npm credential. npm grants it only when the run matches a package's trusted publisher, and each published package has one that names:

| Field       | Value                 |
| ----------- | --------------------- |
| Provider    | GitHub Actions        |
| Repository  | `uxfront-com/inkline` |
| Workflow    | `changesets.yml`      |
| Environment | none                  |
| Permission  | publish               |

Keep the workflow's file name, since the trusted publisher names it, and after a rename the publish fails with a misleading E404. npm also needs each package's `repository.url` to match this repository exactly. So keep `repository` in every published `package.json` pointing at `git+https://github.com/uxfront-com/inkline.git`. The repository is public, so npm adds a provenance attestation to every package it publishes this way.

### Adding a new published package

npm lets you add a trusted publisher only to a package that already exists. Before a new package's first release, a maintainer with publish rights on its scope claims the name once from their machine, then adds the trusted publisher:

```bash
npm publish <placeholder-dir>   # a package.json at 0.0.0 with a README, public access
npm trust github @inkline/<name> --repository uxfront-com/inkline --file changesets.yml --allow-publish
npm trust list @inkline/<name>  # check it
```

Keep in mind that npm expires a new trusted publisher that hasn't published within two days. So add it when the release is ready to merge, not weeks before. The first changeset then takes the package past `0.0.0`, and CI publishes it from there.

`@inkline/shared` still needs both steps. Every framework package depends on it, so do them before the first release that includes it. Without them, the framework packages would publish with a dependency nobody can install.

The seven `@inkline-pro/<framework>` packages need them too, before their first release. In the commands, put `@inkline-pro/<framework>` in place of `@inkline/<name>`.

### The version of `inkline`

Every release moves `inkline`, so one version number names the release and its changelog page. You don't add a changeset for that. `pnpm run ci:version` first runs [`tooling/release-bump`](../tooling/release-bump/src/cli.ts), which reads the pending changesets and adds one for `inkline` when it needs it:

- **A `major`** when any of them is a `major` for a public package. Inkline Pro's packages and the ones at `0.x` count too.
- **A `minor`** when they bump a public package by less.
- **Nothing** when they already bump `inkline` by that much or more, or when they bump no public package.

The entry it adds to the changelog of `inkline` names the packages that changed and their new versions. Every other package gets the version its changesets give it.

### The version of `@inkline/shared`

It starts at 1.0.0, with a `major` changeset, and the framework packages depend on it with a caret range. On `0.x`, a caret range stops at the next minor, so two packages released a minor apart would each bring a copy of their own. Its `./config/*` subpaths are for Inkline's own packages and can change in any version, so a change there is a `patch`.

### The first release of `inkline`

The name `inkline` already exists on npm. It holds the command for the Vue-only Inkline, up to 2.6.1, so it needs no placeholder. The manifest in `tooling/cli` starts at that version, and its first changeset, a `major`, takes it to 3.0.0. Nothing publishes before the versions PR merges, since npm already has 2.6.1.

When the versions PR is ready to merge, the package's owner on npm adds its trusted publisher, two days before the merge at the earliest:

```bash
npm trust github inkline --repository uxfront-com/inkline --file changesets.yml --allow-publish
npm trust list inkline  # check it
```

From 3.0.0 on, `npx inkline` runs the new command. Whoever still needs the old one runs `npx inkline@2`.

## Versioning policy

Conventional Commits suggest a bump level and **don't** pick one for you. You pick it, in the changeset:

- **`patch`** for bug fixes.
- **`minor`** for new public APIs and new options with safe defaults.
- **`major`** for breaking changes, like a removed export, a changed function signature or an output change that breaks the code built on it.

Changesets bumps internal dependencies at the `patch` level for you, through `updateInternalDependencies: "patch"` in [`.changeset/config.json`](../.changeset/config.json).

## Pre-releases

There are no pre-releases yet. If we add a `next` or `canary` channel, it goes here.

## Manual publish (escape hatch)

For a one-off release, like when CI is down, a maintainer logged in to npm can publish from their machine. Those packages won't carry provenance, so keep this for emergencies:

```bash
git checkout main && git pull
pnpm install --frozen-lockfile
pnpm run ci:prepublish
pnpm run ci:version
pnpm exec changeset publish
git push --follow-tags
```

Talk to the team before you do this, since the `changesets/action` PR is the path we prefer.

## See also

- [contributing.md](./contributing.md): when to add a changeset in a PR.
- [`.changeset/config.json`](../.changeset/config.json): the config, with the ignore list and the dependency update policy.
- [`.github/workflows/changesets.yml`](../.github/workflows/changesets.yml): the release workflow.
