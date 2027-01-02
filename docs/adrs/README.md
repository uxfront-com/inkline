# Architecture Decision Records

An ADR records a decision that was **actually made** — the context that made it reasonable, the
decision itself, and the consequences we accepted, including the bad ones. The point is that nobody
pays for the same lesson twice.

## Index

| #                                                                     | Title                                                                   | Date       | Status     | Tags                      |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------- | ---------- | ------------------------- |
| [001](./001-compiler-dx-invests-in-diagnostics.md)                    | Invest compiler DX in diagnostics, ordered coverage → rendering → prose | 2026-07-27 | Superseded | compiler, cli, dx         |
| [002](./002-compiler-export-surface-tiers.md)                         | Tier the `@inkline/compiler` export surface via subpath exports         | 2026-07-29 | Superseded | compiler, api, semver, dx |
| [003](./003-typed-jsx-intrinsic-elements-from-a-vendored-upstream.md) | Type `JSX.IntrinsicElements` from a vendored upstream, behind an alias  | 2026-07-29 | Superseded | core, authoring, dx       |
| [004](./004-inkline-check-does-not-type-check.md)                     | `inkline check` does not type-check; `tsc` owns types                   | 2026-07-28 | Superseded | cli, types, dx            |
| [005](./005-generated-component-authoring-types.md)                   | Keep `InkComponent`'s index signature; generate authoring types         | 2026-08-06 | Superseded | core, compiler, authoring |
| [006](./006-inferred-component-authoring-types.md)                    | Authoring types are inferred from `defineComponent`, not generated      | 2026-08-08 | Superseded | core, compiler, authoring |
| [007](./007-website-ships-as-a-static-site.md)                        | `apps/website` ships as a fully static site on Vercel                   | 2026-08-08 | Accepted   | website, deploy, infra    |
| [008](./008-authoring-surface-is-inferred-from-options-alone.md)      | The inferred surface comes from options alone, not the setup body       | 2026-08-11 | Superseded | core, compiler, authoring |
| [009](./009-emitted-output-is-typechecked-by-a-subprocess-tsc.md)     | Emitted output is typechecked by a subprocess `tsc`, on react and solid | 2026-08-27 | Superseded | compiler, testing, types  |
| [010](./010-defineprops-joins-the-macro-family.md)                    | `defineProps` joins the macro family; the macro registry is formalized  | 2026-08-31 | Superseded | core, compiler, authoring |
| [011](./011-the-defineslot-binding-is-optional.md)                    | The `defineSlot` binding is optional                                    | 2026-09-07 | Superseded | core, compiler, authoring |
| [012](./012-components-compile-with-unframework.md)                   | Components compile with Unframework                                     | 2026-11-15 | Accepted   | components, build, tests  |
| [013](./013-api-reports-are-checked-once.md)                          | The API reports are checked once, by a script                           | 2026-11-19 | Accepted   | components, ci, tests     |
| [014](./014-the-look-is-copied-into-the-project.md)                   | The behavior ships on npm, and the look is copied into the project      | 2026-12-12 | Accepted   | packages, components, cli |
| [015](./015-pro-is-built-on-the-free-families.md)                     | Every family is free, and Pro is what we build on them                  | 2026-12-29 | Accepted   | packages, components, cli |
| [016](./016-a-key-follows-its-subscription.md)                        | A Pro key follows its subscription, and keeps what was paid for         | 2027-01-01 | Accepted   | packages, cli             |
| [017](./017-ci-builds-once-and-reuses-mains-builds.md)                | CI builds once, and reuses what `main` built                            | 2027-01-02 | Accepted   | ci, build, tests          |

ADR-006 was superseded **in part** by ADR-008, for its Decision 1 mechanism claim and its Option D
uniqueness claim only, and then in whole by ADR-012, with every other compiler record.

ADR-012 was superseded **in part** by ADR-013, for the check in its Decision 5 only. The reports it
describes stay, and a script checks them once per CI run instead of a test in each package. ADR-014
supersedes it in part too, for the `.` and `./headless` entries in its Decision 1 only: each package
exports the base components from its root entry, and the prebuilt styled components from `./styled`,
with the stylesheet still at `./css`.

ADR-015 was superseded **in part** by ADR-016, for what the endpoint asks Polar and keeps in its
Decision 5 and for how the year is counted in its Decision 7 only. Polar still issues the keys, and a
key still keeps the versions it covered.

ADR-013 was superseded **in part** by ADR-017, for the job in its Decision 2 only. CI still checks the
reports once per run, after Build Packages and on its artifacts, as a step of the Checks job.

If you arrived here from a link to `008-emitted-output-is-typechecked-in-the-unit-suite.md`: that
draft was never merged, its number was subsequently taken by ADR-008 above, and the decision it
described was never implemented.
[ADR-009](./009-emitted-output-is-typechecked-by-a-subprocess-tsc.md) records what actually shipped.

## Rules

- **Immutable.** An ADR is append-only history. Never edit its substance to match new reality —
  that turns the archive into retroactive fiction. Typo and link fixes are fine.
- **Superseding.** Changed decision? Write a new ADR with `Supersedes: ADR-NNN`; flip the old one's
  status to `Superseded` and add `Superseded by: ADR-MMM`. The chain is the memory.
  When only part of an ADR is overturned and its remaining decisions are still live, say which part
  in both headers and leave the old status at `Accepted` — flipping the whole record would mislead as
  badly as the sentence being corrected. [ADR-006](./006-inferred-component-authoring-types.md) is the
  worked example.
- **Statuses.** `Proposed` → `Accepted` → `Superseded` | `Deprecated`.
- **Numbering.** Sequential, zero-padded to three digits, never reused.
- **The "Bad" consequences section is mandatory.** An ADR with only upside is a press release.
- **Revisit triggers are written at decision time**, while judgment is cold — not retrofitted when
  the decision starts hurting.

## What gets an ADR

Any one of these qualifies:

- Hard or expensive to reverse.
- Others will build on the assumption.
- The losing option was real — the decision was genuinely contested.
- A decision **not** to do something. These prevent the most expensive re-litigations.
- An override of a recommendation, recorded with the same care as any other decision.

Not ADR material: implementation details inside one owner's lane, reversible defaults, taste.

## See also

- [../rfcs/README.md](../rfcs/README.md) — the arguments these decisions came out of. The RFC is the
  argument, the ADR is the ruling.
- [conventions.md](../conventions.md) — code, file, test, and commit conventions.
- [architecture.md](../architecture.md) — how a `.uf.tsx` component becomes seven framework packages.
- [scope.md](../scope.md) — capability boundaries and what is deferred.
