# inkline

The `inkline` command, which copies Inkline's styled components into a project (`inkline add`) and shows what differs after an update (`inkline diff`). It's the one published package under `tooling/`, and its name on npm held the old Vue command up to 2.6.1. The [README](./README.md) says what it does for its users, and [RFC-0002](../../docs/rfcs/0002-ship-the-behavior-on-npm-and-copy-the-look.md) says why it exists.

## Layout

- `src/cli.ts` reads the arguments, runs `add` or `diff` and prints. The exit codes are there too.
- `src/project.ts` finds the project, its `@inkline/<framework>` and its package manager.
- `src/items.ts` reads the registry items from the installed package.
- `src/pro.ts` reads an item from Inkline Pro's endpoint, at the version of the project's `@inkline-pro/<framework>`, and says why a key is refused. [ADR-015](../../docs/adrs/015-pro-is-built-on-the-free-families.md) says what's Pro.
- `src/files.ts` says where each file lands and reads the project's copy, and `src/line-diff.ts` compares the two.
- `src/fail.ts` holds the error whose message the reader sees. Any other error is a bug, and prints its stack.

## Rules

- **No runtime dependencies.** `npx inkline` downloads one small package.
- **Ask nothing, store nothing and run no package manager.** Print the install line instead.
- **Check everything, then write.** Every item is read and every destination is checked before the first write, so a typo or a bad target leaves the project as it was.
- **Read files through `fs`'s default import.** Yarn's `.pnp.cjs` patches that object to read packages from zip files, and a named import keeps the function it had before.
- **Keep no list of components.** The package's `index.json` has the names, so a new family needs no change here. Any other name is Inkline Pro's to know, so a new Pro component needs none either.
- **A free component needs no network.** The command asks the endpoint only for a name the package doesn't have.
- **Never print the license key, or anything that could hold it.** `INKLINE_PRO_KEY` goes in one header, to one host, with no redirect followed. So the messages leave out the endpoint's own text, `fetch`'s error messages and the value of `INKLINE_PRO_URL` it refuses. Two values of a refusal are the exception: a 403's `updatesUntil`, when it looks like `2027-12-29`, and a 403's or a 409's `newest`, when it looks like `1.2.0` or `2.0.0-beta.1`.
- **Say a key is wrong only on a 401.** A 403 with those two values means the key is good and its year of updates has ended. A 403 with the date and no `newest` means the component came out after that year, so the key covers no version of it. A 409 with `newest` means Inkline Pro has the component, and not for the installed version of the package. A 503 means nobody could check the key.
- **Use only syntax Node can strip.** Node 24 runs the source as it is in the tests and in CI's Windows job, so import with the `.ts` extension and write no `enum` or parameter property.

## Try it against another endpoint

`INKLINE_PRO_URL` replaces `https://pro.inkline.io`. It takes plain HTTP only for `localhost` and `127.0.0.1`:

```bash
INKLINE_PRO_URL=http://localhost:8787 INKLINE_PRO_KEY=<a test key> node <checkout>/tooling/cli/src/cli.ts add data-table
```

## Commands

```bash
pnpm --filter inkline build   # tsdown: dist/cli.mjs, for Node 22 and later
pnpm --filter inkline test    # vitest run: each command in a child process, on made-up projects and a stub of Inkline Pro's endpoint
pnpm run test:registry        # after a build: `inkline add` and shadcn's `add` leave the same project, in all seven starter apps, for the Button and, from a local endpoint with a key, for Pro's Data Table
pnpm run test:installs        # after a build: npm, pnpm, Yarn 1, Yarn 4 and Bun, from a subfolder of a monorepo
```
