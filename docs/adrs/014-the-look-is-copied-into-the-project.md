# ADR-014: The behavior ships on npm, and the look is copied into the project

Date: 2026-12-12 · Status: Accepted
Deciders: Project owner · Informed by: [RFC-0002](../rfcs/0002-ship-the-behavior-on-npm-and-copy-the-look.md)
Supersedes: [ADR-012](./012-components-compile-with-unframework.md) **in part**: the `.` and `./headless` entries in its Decision 1, only · Superseded by: none

## Context

Each `@inkline/<framework>` package ships everything today: the base components, the styled ones, their recipe data and a prebuilt stylesheet. [RFC-0002](../rfcs/0002-ship-the-behavior-on-npm-and-copy-the-look.md) carries the full argument and its evidence. What made the decision reasonable, in short:

- **Every family is already two layers.** The base component holds the behavior, and the styled one composes it with a recipe's classes. On `a36fca917`, that's 22 base sources and 13 styled ones under `ui/components/src/components/`.
- **Every problem we measured sits in the styled layer.** You can't change a recipe's options in a packaged component, the stylesheet holds every component whichever ones you use, Angular and Qwik have none, and your build has to keep every token.
- **The styled layer is what needs Styleframe at build time.** No base source imports `virtual:styleframe`, and twelve of the 13 styled sources do.
- **Nothing has to migrate.** npm holds only `0.0.0` placeholders of the packages, so changing what they export is free today.

The owner ruled on 2026-12-12, on the split, the command, its name, the order of the release and RFC-0002's four open questions. On the second question, the owner kept a prebuilt styled entry for the first release, and ruled that the docs always recommend copying. RFC-0002's decision log records each ruling.

## Decision

1. **The base components ship on npm.** Each `@inkline/<framework>` package exports its base components from its root entry, `.`. The `./headless` entry goes.
2. **The prebuilt look ships beside them, at `./styled` and `./css`.** `./styled` holds the styled components that `.` ships today, built by Inkline. `./css` stays the separate stylesheet it is today. A project that imports both gets Inkline's look with no Styleframe and no command.
3. **Every entry has types that work, and loads on a server.** That holds for `.` and `./styled`, in all seven packages.
4. **To own the look, you copy it into your project.** A command writes a styled component and its recipe file into the project, where you can change them. The recipe file calls its recipe from `@inkline/theme`, so your changes sit on top as options.
5. **The recipe definitions stay in `@inkline/theme`.** A fix to a recipe reaches every project through semver.
6. **Inkline's own command is the default way to copy.** `npx inkline add button` writes the files, and `inkline diff button` shows what changed after an update.
7. **The registry is in shadcn's format.** One registry is built once, shipped inside each package and served on the site, so `shadcn add` installs the same files from the same item.
8. **The docs show both commands.** Every page that adds a component has two tabs, Inkline first and shadcn second.
9. **One package per framework.** The seven `@inkline/<framework>` packages stay, as the UXFront vision says.
10. **Copied files go to one default folder per framework,** and `--path` puts them somewhere else. The command stores nothing in the project in its first version.
11. **The command is a published package named `inkline`,** under `tooling/`, at 3.0.0 over the old command's 2.6.1. It's released through the same changesets flow as the other packages.
12. **The docs always recommend copying.** Every page that adds a component leads with `inkline add`. The prebuilt look, `./styled` with `./css`, is an option the docs offer beside it, never the recommended path.

## Consequences

### Good

- A project that wants Inkline's look with no setup gets it from the first release: one install, and two imports from `./styled` and `./css`.
- You can copy a component to change its markup, its default props and its recipe's options, and still get every fix to the behavior and to the recipe.
- A project that copies compiles the recipes it added, with its tokens, into one stylesheet. There's no `treeshake: false` and no load order to keep.
- `inkline diff` works with no config, in all seven frameworks.

### Bad

- A page can't use both lanes yet. Each Styleframe build shortens class names its own way, so the package's `._bg\:cp` and a project's `._bg\:cp` can set different colors. Until Styleframe gives a class name one meaning in every build, a project uses `./styled` and `./css` or its own copies, and not both on one page.
- The `./styled` entry keeps Styleframe's plugin in each package's build, and `@styleframe/runtime` in its dependencies. Unframework's packager leaves `virtual:styleframe` as written, so that entry stays on the hand-written Vite builds.
- The types and the server loading of `./styled` are Inkline's to fix by hand. On `a36fca917`, five packages write no declarations, Angular's point outside the package, and the Svelte and Solid entries throw when a server imports them.
- A project on `./styled` gets the whole prebuilt `./css`, 144,472 bytes in React on `a36fca917`, whichever components it uses.
- Angular and Qwik have no `./css` today, so their `./styled` needs one built for them.
- Removing `./styled` after a real release is breaking.
- Inkline has a command to build and keep, and a registry to generate and test for seven frameworks. Every page that adds a component keeps two commands true, so CI has to run both.
- `npx inkline` runs the old 2023 command until 3.0.0 is published.

## Revisit when

- Styleframe gives a class name one meaning in every build. Then `./styled` and copied components can share a page, and the docs can say "start styled, copy what you change".
- Unframework's packager can write a prebuilt styled entry, so `./styled` can leave the hand-written builds.
- An Angular CLI app or a Qwik app can't read its recipes from the project's own Styleframe build. Then `./styled` is the only look those two have.
- The copied files don't build and render in a real app of one of the frameworks.
- shadcn's command learns to diff with no `components.json`, and to find an item by a short name with no config. Then one of the two tabs isn't worth its upkeep.
