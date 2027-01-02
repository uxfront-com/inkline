# ADR-017: CI builds once, and reuses what `main` built

Date: 2027-01-02 · Status: Accepted
Deciders: Project owner
Supersedes: [ADR-013](./013-api-reports-are-checked-once.md) **in part**: the job in its Decision 2, only · Superseded by: none

## Context

A pull request waited about 25 minutes for `CI Success`, and most of that was work done twice or split badly:

- **The website was built three times.** `pnpm run build` builds it along with the packages, so Build Packages and Type Check each built a site nobody read, and Build Website then built the one that's checked.
- **Type Check built every package again.** It didn't trust Build Packages' artifacts, since a type check against a stale `dist/` passes on the types from before the change.
- **The component tests were split by file count.** The slowest shard ran for half as long again as the fastest.
- **Nothing was reused between runs.** CI restored no Turbo cache, so a change to the docs built every package.
- **Each browser job installed system packages with `apt`,** which could take over 9 minutes when Ubuntu's servers were slow.

## Decision

1. **Build Packages builds everything but the website, once.** Every check that needs the packages reads its artifacts, the type check included: they come from the same run, so from the same commit, and can't be stale. `pnpm run typecheck` still builds first for contributors. Build Website builds only the three packages the site needs, and waits for nothing.
2. **The short checks share one job.** The lint, the formatting, the type check, the components' `test:recipes`, the API reports, the packed packages and the unit tests are steps of Checks, and each runs when one before it fails. The unit tests run whole, so their coverage thresholds hold in CI too.
3. **The component tests are split by seconds.** `ui/components/scripts/case-seconds.json` holds what each case took in a CI run, and a case still runs on all its targets in one shard.
4. **CI restores Turbo's builds from `main`, and only a push to `main` saves them.** That push restores nothing and builds every package. Only builds are reused: a test's key doesn't cover the builds it reads, so its result never is. Each run's summary lists what was restored.
5. **The browser jobs run in Playwright's image,** at the lockfile's version, and a test holds the two together. The image draws Arabic text with FreeSerif, which the components' list of system fonts now names.
6. **CI runs on `merge_group` too,** so `main` can have a merge queue.

## Consequences

### Good

- A pull request builds each package at most once per commit, and not at all when `main` has built the same inputs.
- The slowest shard sets a run's length, and the shards now end close together.
- A pull request can't change what `main` or another pull request restores.

### Bad

- **A wrong key restores a wrong build.** When a build reads a file that `turbo.json` doesn't know about, a pull request that changes only that file passes on the old build. The next push to `main` builds it afresh and shows it, one merge late.
- `case-seconds.json` is a measurement, so it ages. A case nobody has measured counts as an average one, and someone has to measure again when the shards drift apart.
- A failure in Checks shows as one red job, so you open it to see which step failed.
- The image's tag is written in four jobs, and a pull request that moves `playwright` has to move it by hand, Dependabot's included.

## Revisit when

- A restored build turns out to differ from a fresh one.
- The slowest shard takes over 20% longer than the average with fresh measurements, which means one case is too long for a shard.
- Turbo can include the builds a test reads in its key, which would let CI reuse test results.
