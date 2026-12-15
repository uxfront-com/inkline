# inkline

The `inkline` command, which copies Inkline's styled components into a project (`inkline add`) and shows what differs after an update (`inkline diff`). It's the one published package under `tooling/`, and its name on npm held the old Vue command up to 2.6.1. The [README](./README.md) says what it does for its users, and [RFC-0002](../../docs/rfcs/0002-ship-the-behavior-on-npm-and-copy-the-look.md) says why it exists.

## Layout

- `src/cli.ts` reads the arguments, runs `add` or `diff` and prints. The exit codes are there too.
- `src/project.ts` finds the project, its `@inkline/<framework>` and its package manager.
- `src/items.ts` reads the registry items from the installed package.
- `src/files.ts` says where each file lands and reads the project's copy, and `src/line-diff.ts` compares the two.
- `src/fail.ts` holds the error whose message the reader sees. Any other error is a bug, and prints its stack.

## Rules

- **No runtime dependencies.** `npx inkline` downloads one small package.
- **Ask nothing, store nothing and run no package manager.** Print the install line instead.
- **Check everything, then write.** Every item is read and every destination is checked before the first write, so a typo or a bad target leaves the project as it was.
- **Read files through `fs`'s default import.** Yarn's `.pnp.cjs` patches that object to read packages from zip files, and a named import keeps the function it had before.
- **Keep no list of components.** The package's `index.json` has the names, so a new family needs no change here.
- **Use only syntax Node can strip.** Node 24 runs the source as it is in the tests and in CI's Windows job, so import with the `.ts` extension and write no `enum` or parameter property.

## Commands

```bash
pnpm --filter inkline build   # tsdown: dist/cli.mjs, for Node 22 and later
pnpm --filter inkline test    # vitest run: each command in a child process, on made-up projects
pnpm run test:registry        # after a build: `inkline add` and shadcn's `add` leave the same project, in all seven starter apps
pnpm run test:installs        # after a build: npm, pnpm, Yarn 1, Yarn 4 and Bun, from a subfolder of a monorepo
```
