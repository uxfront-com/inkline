# ADR-014: The behavior ships on npm, and the look is copied into the project

Date: 2026-12-12 · Status: Proposed
Deciders: Project owner · Informed by: [RFC-0002](../rfcs/0002-ship-the-behavior-on-npm-and-copy-the-look.md)
Supersedes: [ADR-012](./012-components-compile-with-unframework.md) **in part**: the `.` and `./headless` entries in its Decision 1, only · Superseded by: none

## Context

Each `@inkline/<framework>` package ships everything today: the base components, the styled ones, their recipe data and a prebuilt stylesheet. [RFC-0002](../rfcs/0002-ship-the-behavior-on-npm-and-copy-the-look.md) carries the full argument and its evidence. What made the decision reasonable, in short:

- **Every family is already two layers.** The base component holds the behavior, and the styled one composes it with a recipe's classes. On `a36fca917`, that's 22 base sources and 13 styled ones under `ui/components/src/components/`.
- **Every problem we measured sits in the styled layer.** You can't change a recipe's options in a packaged component, the stylesheet holds every component whichever ones you use, Angular and Qwik have none, and your build has to keep every token.
- **The styled layer keeps the packages off Unframework's packager.** No base source imports `virtual:styleframe`, and twelve of the 13 styled sources do.
- **Nothing has to migrate.** npm holds only `0.0.0` placeholders of the packages, so changing what they export is free today.

The owner ruled on 2026-12-12, on the split, the command, its name and the order of the release. RFC-0002's decision log quotes each ruling.

## Decision

1. **The base components stay on npm.** Each `@inkline/<framework>` package holds the base components only, with types, and loads on a server. No package holds a styled component, a stylesheet or recipe data.
2. **The look is copied into your project.** A command writes a styled component and its recipe file into the project, where you own them. The recipe file calls its recipe from `@inkline/theme`, so your changes sit on top as options.
3. **The recipe definitions stay in `@inkline/theme`.** A fix to a recipe reaches every project through semver.
4. **Inkline's own command is the default.** `npx inkline add button` writes the files, and `inkline diff button` shows what changed after an update. The command is named `inkline`.
5. **The registry is in shadcn's format.** One registry is built once, shipped inside each package and served on the site, so `shadcn add` installs the same files from the same item.
6. **The docs show both commands.** Every page that adds a component has two tabs, Inkline first and shadcn second.
7. **One package per framework.** The seven `@inkline/<framework>` packages stay, as the UXFront vision says.
8. **A package exports the base components from its root entry.** The `./headless` and `./css` entries go.
9. **Copied files go to one default folder per framework,** and `--path` puts them somewhere else. The command stores nothing in the project in its first version.
10. **The command is a published package named `inkline`,** under `tooling/`, at 3.0.0 over the old command's 2.6.1, released through the same changesets flow as the other packages.

## Consequences

### Good

- You can change a styled component's markup, its default props and its recipe's options, and still get every fix to the behavior and to the recipe.
- Your own Styleframe build compiles the recipes you added, with your tokens, into one stylesheet. There's no `treeshake: false` and no load order to keep.
- Angular and Qwik can get Inkline's look the same way as the other five, once their recipes build in the project.
- With no styled source left in the packages, nothing keeps them off Unframework's packager.
- `inkline diff` works with no config, in all seven frameworks.

### Bad

- Styleframe becomes a requirement for a styled component. Today the default theme needs none.
- A fix to a styled component's markup reaches a project only when its owner pulls it.
- Inkline has a command to build and keep, and a registry to generate and test for seven frameworks.
- Every page that adds a component keeps two commands true, so CI has to run both.
- `npx inkline` runs the old 2023 command until 3.0.0 is published.

## Revisit when

- An Angular CLI app or a Qwik app can't read its recipes from the project's own Styleframe build.
- The copied files don't build and render in a real app of one of the frameworks.
- Unframework's packager can't write the seven packages, or writes them only as one package with a subpath per framework.
- shadcn's command learns to diff with no `components.json`, and to find an item by a short name with no config. Then one of the two tabs isn't worth its upkeep.
- People rarely change more than token values in their copies, so the copy buys them little.
