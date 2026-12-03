# Documentation maintenance

A guide that no longer matches the code sends you down the wrong path, and you only find out once something fails. This page is how we keep `AGENTS.md` and `docs/*.md` from drifting away from the code they describe.

## Core principle: pointers, not duplicates

Most drift comes from docs that _restate_ a config or code that lives somewhere else. We stop it at the source: the docs **point at** the files that hold the facts, like `oxlint.config.ts`, `package.json:scripts` or `ui/components/scripts/...`, and don't copy what's in them. A reader who needs the exact rule reads the config, and a reader who needs the _intent_ reads the doc.

Here's the difference:

- **Write:** "Lint config lives in [`oxlint.config.ts`](../oxlint.config.ts). OXLint with `typeAware: true`."
- **Don't write:** "Lint ignores `.context/**`, `.old/**`, `ui/**/.styleframe/**`, …", since it copies the config and drifts the day the config changes.

When you write or review a doc, ask whether a reader would lose anything important if a paragraph became a link to its source. If they wouldn't, make it the link.

## Five defenses in depth

We guard against drift in five ways:

| #   | Defense                                   | Where it lives                                                                       |
| --- | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | Pointers, not duplicates                  | This principle, in every doc                                                         |
| 2   | Automated link/path integrity check       | [`tooling/agents-check`](../tooling/agents-check/): Vitest, in the standard test job |
| 3   | PR template with "docs touched?" reminder | [`.github/pull_request_template.md`](../.github/pull_request_template.md)            |
| 4   | Selective generation for stable lists     | Deferred, until a specific drift bites                                               |
| 5   | Quarterly audit                           | Calendar event, with the "Audit checklist" below                                     |

## Cross-references: if you change X, update Y

Use this table when you review your own PR. If something in the left column changed, check the right column.

| If you change…                                                                                                    | …consider updating                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm-workspace.yaml` or top-level directory shape                                                                | [AGENTS.md](../AGENTS.md), [conventions.md](./conventions.md), "Workspace layout"                                                   |
| Root `package.json` scripts                                                                                       | [contributing.md](./contributing.md), [AGENTS.md](../AGENTS.md), "Commands"                                                         |
| [`oxlint.config.ts`](../oxlint.config.ts), [`oxfmt.config.ts`](../oxfmt.config.ts), [`turbo.json`](../turbo.json) | [conventions.md](./conventions.md), only if the _kind_ of tooling changes, not for edits to an ignore list                          |
| `.changeset/config.json`                                                                                          | [release-process.md](./release-process.md)                                                                                          |
| `ui/components`' build, test or preview commands, or `unframework.config.ts`                                      | [contributing.md](./contributing.md), [`ui/components/AGENTS.md`](../ui/components/AGENTS.md), the per-framework UI AGENTS.md files |
| Adding/removing a workspace package                                                                               | [AGENTS.md](../AGENTS.md), [architecture.md](./architecture.md) "Packages", create a new `AGENTS.md` for the package                |
| Making a decision that is hard to reverse, was genuinely contested or that others will build on                   | File an ADR in [`docs/adrs/`](./adrs/) and add it to the [index](./adrs/README.md)                                                  |

This table can drift too, so keep it short. Add a link in the doc that needs it before you add a row here.

## Automated link integrity check

[`tooling/agents-check/src/link-integrity.test.ts`](../tooling/agents-check/src/link-integrity.test.ts) is a single Vitest test. It reads every `AGENTS.md` in the repository and every Markdown file under `docs/` and `.github/`, takes out the relative links, with code fences stripped and fragments dropped, and checks that each target exists on disk. Any miss fails CI's standard test job, so the most common failure, a renamed or deleted file, gets caught on its own.

This check does **not** check that what a doc says is true. A doc that says "the lint config uses `typeAware`" still passes once `typeAware` is gone from the source, since the _link_ still resolves. That kind of drift is the audit's job, below.

## PR template

[`.github/pull_request_template.md`](../.github/pull_request_template.md) carries a small checklist. Its key item asks whether the PR changes public API, the build flow, the conventions or the repository's structure, and if it does, whether the `AGENTS.md` and `docs/` files it affects were updated. Nothing enforces it. The goal is to raise the question on every PR.

## Audit checklist (quarterly)

Once a quarter, walk this list against the current source:

1. **[AGENTS.md](../AGENTS.md):** does the workspace map match `pnpm-workspace.yaml`? Are the `pnpm run` commands it lists still the right ones?
2. **[architecture.md](./architecture.md):** do the build scripts it links still exist and do what it says? Does the "Packages" table match `pnpm-workspace.yaml`?
3. **[conventions.md](./conventions.md):** does the "Tooling" table match what's actually set up in `turbo.json`, `oxlint.config.ts`, `oxfmt.config.ts`, each package's `vite.config.ts` and `package.json`?
4. **[contributing.md](./contributing.md):** do the dev-loop commands still give you a working environment? Walk the new contributor's path from start to end.
5. **[release-process.md](./release-process.md):** does the changeset flow still match `.github/workflows/changesets.yml`?
6. **[authoring-components.md](./authoring-components.md):** does its main example, the badge, still exist? Does `@uxfront/unframework` still export the primitives it uses?
7. **Each package's `AGENTS.md`:** does the package still exist? Do its claims about entry points match `main`, `module` and `exports` in its `package.json`?

Record what you find in a tracking issue, and fix it all in a single docs PR.

## When to defer

A section that's turning into a list that drifts, like a registry or a table that mirrors the code, shouldn't be kept up by hand. Do one of these instead:

- Replace it with a one-line pointer to the source file.
- File a follow-up to generate it from the source in a package's build, the "Selective generation for stable lists" row in the table above.

## See also

- [conventions.md](./conventions.md): the conventions these docs describe.
- [contributing.md](./contributing.md), "Pull requests": the expectation that docs change with the code.
- [AGENTS.md](../AGENTS.md): the entry point this page protects.
- [adrs/README.md](./adrs/README.md): the decision records. Unlike the docs above, an ADR never changes to match the code. A newer ADR supersedes it.
