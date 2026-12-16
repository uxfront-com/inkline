# RFC-0002: Ship the behavior on npm, and copy the look into the project

Status: Decided · Class: 3 · Comment window: opened and closed 2026-12-12
Author: Inkline maintainers · Reviewers: Project owner · Informed by: three decision records written on 2026-12-11 and 2026-12-12, re-verified against `a36fca917`
Outcome: [ADR-014](../adrs/014-the-look-is-copied-into-the-project.md)

This RFC asks where each part of an Inkline component lives: on npm, or in the code of the project that uses it. The answer changes what every `@inkline/<framework>` package exports, so it's a public contract. That makes it Class 3: "One-way. Public contracts, data semantics" ([README](./README.md), "Reversibility classes size the process").

The argument was made in three decision records before this RFC. They're the source, and every number below was measured again on `a36fca917`, the commit the work branches from. Claims about other projects link the page they come from.

## Problem

Today you install one `@inkline/<framework>` package and get everything: the base components, the styled ones, their recipes and a prebuilt stylesheet. You can change your theme's token values. You can't change a recipe's variants, a default prop or the markup around a slot without rebuilding the styled component by hand.

Every family is already two layers. `headless/I<Name>Base.uf.tsx` holds the behavior, and `styled/I<Name>.uf.tsx` composes it with a recipe's classes ([`ui/components/AGENTS.md`](../../ui/components/AGENTS.md), "Headless and styled"). On `a36fca917`, the eleven families have 22 base sources in 1,144 lines and 13 styled sources in 736 lines (`wc -l` over `ui/components/src/components/*/{headless,styled}/*.uf.tsx`).

Every problem we measured sits in the styled layer:

- **The recipe is bound at Inkline's build.** `IButton.styleframe.ts` calls `useButtonRecipe(s)` with no options, and each package's Vite build resolves `virtual:styleframe` with Inkline's own config (`ui/components/src/components/button/styled/IButton.styleframe.ts`). `useButtonRecipe` takes overrides and a `filter` (`@styleframe/theme`, `dist/utils/createUseRecipe.d.ts`), and the packaged Button is built without them, so it can't take a changed recipe. The docs tell you to put the two pieces together yourself ([`05.component-pieces.md`](../../apps/docs/content/docs/01.getting-started/05.component-pieces.md), line 37).
- **One stylesheet holds everything.** `ui/react/dist/index.css` is 144,472 bytes, 22,518 gzipped, whichever components the app uses. `ui/react/dist/index.js` is 154,338 bytes, 19,165 gzipped, with every styled component, its recipe data and Styleframe's runtime inlined (measured on a build of `a36fca917`).
- **Your build has to keep every token.** Every framework on the installation page turns tree-shaking off with `transpiler: { treeshake: false }`, and the two stylesheets have to load in order ([`01.installation.md`](../../apps/docs/content/docs/01.getting-started/01.installation.md), lines 171 to 241 and "Load the styles").
- **Angular and Qwik ship no stylesheet.** Neither package has a `./css` entry, so their styled components "render without Inkline's look for now" ([`04.framework-support.md`](../../apps/docs/content/docs/01.getting-started/04.framework-support.md), lines 64 and 82).
- **The styled layer keeps Inkline off Unframework's packager.** No base source imports `virtual:styleframe`. Twelve of the 13 styled sources do, and so does every recipe file (`grep` over `ui/components/src/components`). Only a build that runs Styleframe's plugin resolves that import, and Unframework passes it through as written ([Unframework's `AGENTS.md`](https://github.com/uxfront-com/unframework/blob/main/AGENTS.md), opening paragraph).

Two packaging defects stand whichever option wins:

- **Six of the seven packages ship no usable type declarations.** The React, Vue, Svelte, Solid and Qwik manifests name no `types`, and their `dist` holds no `.d.ts`. Angular's manifest points at `dist/.inkline/index.d.ts`, which the build doesn't write, and the `dist/index.d.ts` it does write re-exports `../../components/dist/angular/index.ts`, a path outside the package. Only Astro's declarations resolve.
- **The Svelte and Solid packages don't load on a server.** Importing `ui/svelte/dist/index.js` in Node 24 throws `window is not defined`, and `ui/solid/dist/index.js` throws "Client-only API called on the server side". React and Vue render `IButton` to HTML from the same probe.

**Why now.** Every package is at 0.2.0 in the repository, and npm holds only `0.0.0` and `0.0.0-stage` placeholders (`npm view @inkline/react versions`). Changing what a package exports is free today. After the first real release, it's breaking.

### Constraints

Fixed:

1. **Inkline is a UI library with no compiler of its own** ([`AGENTS.md`](../../AGENTS.md), "Rules"). A change to what Unframework emits or packages, or to Styleframe, is a request in that project.
2. **One tested component in seven frameworks.** The base components are what Inkline tests on every target, in a browser and on a server ([ADR-012](../adrs/012-components-compile-with-unframework.md)).
3. **The recipe definitions are Inkline's, in `@inkline/theme`.** The [UXFront vision](https://raw.githubusercontent.com/uxfront-com/.github/main/VISION.md) puts every component recipe there.

Traditional, and open to change:

1. **One prebuilt stylesheet per package.** It's how the packages ship today, and nothing outside them depends on it.
2. **A styled entry at `.`.** Nobody imports it yet, since nothing real is on npm.

## Options considered

The four options differ in what lives on npm and what lives in your project:

| Option                                 | On npm                                                  | In your project                                        |
| -------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| A. npm only, as today                  | Styled and base components, the stylesheet, the recipes | A Styleframe config with token values                  |
| B. Copy everything                     | Styleframe's runtime only                               | Base and styled components, recipes                    |
| C. Install the behavior, copy the look | Base components, recipe definitions (`@inkline/theme`)  | The styled component and its recipe file               |
| D. Ship the `.uf.tsx` source           | Unframework's bundler plugin, Styleframe                | The `.uf.tsx` sources, compiled in the app's own build |

### Option A: npm only, as today

Keep shipping styled and base components, recipes and a stylesheet in each package, and fix the packaging.

The case for it: it's the simplest model to explain, and every fix reaches every user through semver. There's no command to build or keep.

MUI, Mantine, Nuxt UI and HeroUI all ship this way, and HeroUI argues for it in so many words: "A Living Library, Not Copy-Paste" ([HeroUI docs](https://heroui.com/docs/react/getting-started)). The missing types and the server failures are packaging defects. Unframework's packager is documented to fix both, so they don't count against the model ([Unframework's packaging page](https://github.com/uxfront-com/unframework/blob/main/apps/web/content/docs/4.tooling/4.packaging.md), "Each framework's format").

What it costs: you still can't change a recipe's variants, a default prop or the markup around a slot without rebuilding the styled component by hand. The stylesheet can't shrink to what your app uses, since it's built before your app exists. Angular and Qwik still need a stylesheet of their own.

### Option B: copy everything

A command writes the base and the styled components, and their recipes, into your project. npm keeps only Styleframe's runtime.

The case for it: it's the model developers like most. shadcn/ui's first principle is "Open Code: The top layer of your component code is open for modification" ([shadcn/ui docs](https://ui.shadcn.com/docs)), and 56% of State of React 2025's respondents have used it, with 90% retention ([State of React 2025](https://2025.stateofreact.com/en-US/libraries/component-libraries/)). The code is in your repository, where you and your coding agent can read all of it. Inkline would stop publishing seven packages in step.

What it costs: the base layer is the code Inkline tests on seven targets against its Open Components checklist. Copied, it's a snapshot with no update path. shadcn's CLI documents no update command, only `add --diff` and `add --overwrite` ([shadcn CLI](https://ui.shadcn.com/docs/cli)). The copy would also be Unframework's output, so a team with two frameworks forks its design system once per framework. None of the copy-in libraries we checked ships this model: shadcn moved its headless components to `@shadcn/react` in June 2026, so "the hard interaction logic stays tested in one place" ([shadcn changelog, June 2026](https://ui.shadcn.com/docs/changelog/2026-06-chat-components)).

### Option C: install the behavior, copy the look

The base components stay versioned npm packages. A command writes each styled component and its recipe file into your project. The recipe definitions stay in `@inkline/theme`.

The case for it: you own the part you want to change, and the tested part keeps its updates. It's the split the copy-in field has converged on.

spartan's line for Angular is "Install the behavior. Copy the styles." ([spartan](https://www.spartan.ng/documentation/introduction)), Starwind v3 moved its behavior into a runtime package ([Starwind v3](https://starwind.dev/blog/migrating-to-starwind-ui-v3/)), and shadcn-vue, shadcn-svelte and Qwik UI build on `reka-ui`, `bits-ui` and `@qwik-ui/headless`.

Inkline's sources already have the split, and it removes the styling problems at their root: your own Styleframe build compiles the recipes you added, with your tokens, into one stylesheet. That means no `treeshake: false` and no load order.

The copied recipe file is short, like the Button's nine lines, and it calls `useButtonRecipe(s)` from `@inkline/theme`. The recipe itself, 1,310 lines for the Button (`ui/theme/src/recipes/button/useButtonRecipe.ts`), stays on npm. So a contrast fix still reaches you, and your changes sit on top as options. With no base source importing `virtual:styleframe`, nothing keeps the packages off Unframework's packager.

What it costs: Styleframe becomes a requirement for a styled component. A fix to a styled component's markup reaches your project only when you pull it. There's a registry to generate and a command to keep, for seven frameworks.

A stock Angular CLI app takes no Vite plugin, so its styled components need another way to read their recipes, and so does Qwik. Neither is tested yet.

### Option D: ship the `.uf.tsx` source

The project takes the `.uf.tsx` sources and compiles them in its own build, with Unframework's bundler plugin.

The case for it: it's the only option where a team with several frameworks owns one copy of its design system. Nobody else can offer it, and Unframework's packager already exports the sources under `./source/*` ([Unframework ADR-0077](https://github.com/uxfront-com/unframework/blob/main/docs/adrs/0077-per-target-packaging.md), "Manifest").

What it costs: every app takes Unframework into its build, and every edit is in a language you have to learn first. The docs promise the opposite today: "nothing on these pages needs it" ([`00.index.md`](../../apps/docs/content/docs/01.getting-started/00.index.md), line 85).

## Trade-off summary

|                     | A. npm only                         | B. Copy everything                               | C. Behavior on npm, look copied            | D. Ship the source                    |
| ------------------- | ----------------------------------- | ------------------------------------------------ | ------------------------------------------ | ------------------------------------- |
| Delivery cost       | Low. Fix the packaging              | High. A command, and every base component copied | Medium. A registry, a command, packaging   | Medium. Packaging the sources         |
| Operational cost    | Seven packages, one stylesheet each | No packages, no update path for behavior         | Seven packages, a registry and a command   | One package, Unframework in every app |
| Reversibility       | Two-way                             | One-way. Copies can't be recalled                | One-way for the look, two-way for behavior | One-way. Apps build on the source     |
| Risk, blast radius  | Low. Users can't change the look    | High. A behavior fix misses every copy           | Medium. A markup fix waits for a pull      | High. A compiler in every app         |
| What you can change | Token values                        | Everything                                       | The look, the recipe's options, the markup | Everything, in `.uf.tsx`              |

## Recommendation

**Option C, with Inkline's own command by default and a registry in shadcn's format.** You run `npx inkline add button`, and the styled Button and its recipe file land in your project. The same files install with shadcn's command, from the same registry. The docs show both, in two tabs, Inkline's first.

### How the files get there

Two tests on 2026-12-12 settled the mechanism. Both ran with shadcn's CLI 4.24.1 and Node 24, in seven fresh projects with no `components.json`: React, Vue, Svelte, Solid, Qwik, Angular and Astro.

**shadcn's format works in all seven.** A "universal" item, whose every file names a `target`, installed with `shadcn add` in all seven, wrote both files byte for byte and changed nothing else. shadcn documents it: "As of `2.9.0`, you can create universal items that can be installed without framework detection or components.json" ([shadcn registry examples](https://ui.shadcn.com/docs/registry/examples)).

**shadcn's command alone falls short on updates.** Its `add --diff` and `add --dry-run` stop at "You need to create a components.json file to add components." The file it asks for wants Tailwind settings Inkline doesn't use, and `shadcn init`, which writes it, asks which React component library to use. Over an edited file, with nobody at the keyboard, `add` asks "Would you like to overwrite? (y/N)", keeps the file and exits 0.

**A small command of Inkline's own does both jobs.** A throwaway `inkline add` and `inkline diff`, 142 lines with no dependencies, read the same item from the installed `@inkline/<framework>` package. In all seven projects:

- It wrote every project file byte for byte the same as `shadcn add` did.
- It found the framework in `package.json`, so you never type it.
- `inkline diff button` showed your edits with no config, and `add` over an edited file kept it, said so and exited 2.
- It took 47 to 52 ms per run, against 441 to 510 ms for shadcn's command, which installs 228 packages.

So the command stays thin on three conditions:

- One registry, in shadcn's format, feeds both tabs. It's built once, shipped inside each package and served on the site.
- The command only reads, compares and writes. It doesn't prompt, set up Styleframe or run a package manager.
- One CI check runs both commands in fresh projects and compares the files.

The command takes the name `inkline` on npm, where version 2.6.1 is the 2023 command for Inkline's Vue library (`npm view inkline`). The new one is a major version over it.

### The strongest argument against it

Styleframe becomes a requirement for a styled component. Today the default theme needs none: you import a stylesheet and you're done. Under C, your project has to run Styleframe's build, with your theme and the recipes you added, before a styled Button looks like anything at all. A team that picked a component library so it wouldn't have to configure a styling tool gets a build step it didn't ask for.

And a fix to a styled component's markup reaches your project only when you pull it. Say Inkline fixes how the Button places its Spinner. Your copy keeps the old markup until you run `inkline diff` and take the change.

Chakra cut its copied snippets to five in March 2025 over this: "Those files are yours. The CLI does not merge updates on upgrade" ([Chakra UI](https://chakra-ui.com/blog/refactoring-snippets)).

The answer to both is the size of the copy. The behavior, its accessibility and its tests stay on npm, where a fix reaches everyone. The recipe definitions stay in `@inkline/theme`, so a contrast fix does too.

What's copied is the markup that composes them, like the Button's 105 lines of React output, which is the part people copy a component to change. `inkline diff` shows what changed after an update, on the first day. Styleframe's build is the setup the installation page already asks for, with `npx styleframe init` ([`01.installation.md`](../../apps/docs/content/docs/01.getting-started/01.installation.md), line 147).

### What's still unproven

Three things weren't tested, by the owner's choice, and each is the first question of the work that meets it:

1. Whether an Angular CLI app and a Qwik app can read their recipes from the project's own Styleframe build.
2. Whether the copied files build and render in a real app of each framework.
3. Whether Unframework's packager can write the seven packages. It writes one package with a subpath per framework (ADR-0077), and the vision says Inkline ships one package per framework.

A framework that can't meet the plan is a stop for the owner, never a quiet exception.

## Open questions

The owner ruled on the first four on 2026-12-12, and the decision log has each answer. The owner took the recommendation on 1, 3 and 4, and on 2 added a prebuilt styled entry to it. The other four stay open, each owned by the work that settles it.

| #   | Question                                                               | Recommended                                                                                                                                                                                        | Owner                      | Resolves by                           |
| --- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------- |
| 1   | One package per framework, or one for all?                             | Seven, `@inkline/<framework>`, as the vision says. The case for one: Unframework's packager writes that shape, and its ADR-0077 argues for it                                                      | Project owner              | Decided 2026-12-12                    |
| 2   | What does a package export once the look is gone?                      | The base components from the root entry, with no `./headless` and no `./css`. Only placeholders are on npm, so nothing migrates                                                                    | Project owner              | Decided 2026-12-12                    |
| 3   | Where do copied files go, and how does the command find one you moved? | One default folder per framework, a `--path` flag, and nothing stored in the project in the first version                                                                                          | Project owner              | Decided 2026-12-12                    |
| 4   | Where does the command live, and how is it released?                   | A published package named `inkline` under `tooling/`, at 3.0.0 over the old command's 2.6.1, through the same changesets flow                                                                      | Project owner              | Decided 2026-12-12                    |
| 5   | How do an Angular CLI app and a Qwik app read their recipes?           | Open                                                                                                                                                                                               | The registry work          | Before the command work starts        |
| 6   | Does Unframework's packager or today's Vite builds write the packages? | Decided: today's Vite builds, for both entries. The packager writes one package with every component under a subpath per framework, so it can't write seven packages or leave the styled layer out | The behavior-only packages | That work's plan                      |
| 7   | How do Angular and Qwik get a `./css`?                                 | Decided: as the other five do. The styled entry imports `virtual:styleframe.css`, and Vite extracts it to `dist/index.css`. Qwik's build gives it that fixed name                                  | The behavior-only packages | That work's plan                      |
| 8   | Can a `./styled` component and a copied one share a page?              | Not yet. Each Styleframe build shortens class names its own way, so one name can mean two things. Fixing it is a request in Styleframe                                                             | Project owner              | Before the docs show both on one page |

## Decision log

2026-12-12, decided by the project owner: **the split.** The base components stay npm packages, the styled component and its recipe file are copied into the project, and the recipe definitions stay in `@inkline/theme`. In the owner's words:

> Good. I agree with this.

2026-12-12, decided by the project owner: **the command.** Inkline's own command adds a component by default, the registry is in shadcn's format, and the docs show Inkline and shadcn in two tabs. In the owner's words:

> I'd make it shadcn compatible, but I'd use our own CLI for it by default. In the docs, we'd use tabs, Inkline and shadcn in the guide on how to add the component.

2026-12-12, decided by the project owner: **the command's name is `inkline`.**

2026-12-12, decided by the project owner: **no throwaway test before the work starts.** The three unproven points above become the first question of the work that meets each one.

2026-12-12, decided by the project owner: **the release waits for the split.** The owner merges the versions pull request, [#789](https://github.com/uxfront-com/inkline/pull/789), once the split is on `main`.

2026-12-12, decided by the project owner: **one package per framework.** The seven `@inkline/<framework>` packages stay, as the UXFront vision says, as open question 1 recommended.

2026-12-12, decided by the project owner: **the base components at the root, and the prebuilt look at `./styled`, in the first release.** Each package exports its base components from `.`, and `./headless` goes. Beside them, `./styled` takes the prebuilt styled components that `.` ships today, and `./css` stays the separate stylesheet it is today. So a project gets Inkline's look with no Styleframe and no command.

This differs from open question 2's recommendation in two ways. It keeps `./css`, and it ships `./styled` now, where the recommendation left it for a later minor. The owner wants the look in the first release, and every entry, base and styled, ships with types that work.

That ruling comes with a limit, measured on `a36fca917`. Styleframe shortens class names in every production build, and each build picks its own.

In the package's stylesheet, `._bg\:cp` sets `var(--color--primary)`. In a project whose copied Button recipe uses a color named `pink`, the same `._bg\:cp` sets `var(--color--pink)`. So until Styleframe gives a class name one meaning in every build, a page uses the package's stylesheet or the project's own recipes, and not both. That's open question 8.

2026-12-12, decided by the project owner: **copied files go to one default folder per framework,** and `--path` puts them somewhere else. The command stores nothing in the project in its first version, as open question 3 recommended.

2026-12-12, decided by the project owner: **the command is a published package named `inkline`, under `tooling/`,** at 3.0.0 over the old command's 2.6.1, released through the same changesets flow, as open question 4 recommended.

2026-12-12, decided by the project owner: **the docs always recommend the split.** Copying the look with `inkline add` is the way the docs recommend, every time. The prebuilt look, `./styled` with `./css`, is an option beside it, for a project that wants Inkline's look with no setup. [ADR-014](../adrs/014-the-look-is-copied-into-the-project.md) records the outcome.
