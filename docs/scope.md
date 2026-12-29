# Scope

This page says what Inkline ships today, and what it leaves to the projects it builds on. Use it to tell where a request belongs. It lists boundaries, not a backlog, and we discuss the roadmap in GitHub issues.

## What ships today

Inkline is a UI library. It ships its component families in seven frameworks, styled with Styleframe:

| Package                                                | What it holds                                                                                                                                                                                             |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@inkline/{react,vue,svelte,solid,angular,qwik,astro}` | One package per framework, each with a base entry (`.`), a styled entry (`./styled`) and a stylesheet (`./css`), all with type declarations, and the styled components as registry items (`./registry/*`) |
| `@inkline/components` (private)                        | The `.uf.tsx` sources, their Styleframe recipes, tests and examples                                                                                                                                       |
| `@inkline/theme`                                       | The Styleframe recipes the components use, with the names and options they had in `@styleframe/theme` 3.x                                                                                                 |
| `@inkline-pro/*` (not out yet)                         | Inkline Pro: one package per framework with the behavior of the paid components, under the license in [`pro/`](../pro/AGENTS.md)                                                                          |
| `@inkline/shared`                                      | The live region and the stack of open dialogs every package in a page shares, and the build settings of Inkline's packages                                                                                |
| `inkline` ([`tooling/cli`](../tooling/cli/AGENTS.md))  | The command that copies a styled component into a project (`inkline add`) and shows what differs from the installed package (`inkline diff`). Both read Inkline Pro's components with a license key       |
| `website` ([`apps/docs`](../apps/docs/AGENTS.md))      | The documentation site                                                                                                                                                                                    |

Every component family is free, under the MIT license. Inkline Pro is what we sell on top of them, and its styled components need a license key to copy. [ADR-015](./adrs/015-pro-is-built-on-the-free-families.md) says where the line is.

Each folder in [`ui/components/src/components/`](../ui/components/src/components/) is a component family. The packages export components, and three functions: `toast()`, with its four types, which raises a toast in the Toaster from anywhere, `confirmDialog()`, with its options' type, which asks a question in the Confirm Dialog from anywhere and gives the answer, and `fileOf()`, which returns the browser's `File` for a file people added to a File Upload. Astro's package has none of them, since it runs no code in the page. Each framework package depends only on its framework, `@inkline/shared` and `@styleframe/runtime` at runtime, and its base entry needs no `@styleframe/runtime`. All but Astro's also depend on `@floating-ui/dom`, which places the components that float, like the Tooltip. [architecture.md](./architecture.md) explains how a component becomes the seven packages.

## Left to other projects

Some requests belong to the projects Inkline builds on, so we route them there:

- **Project setup.** The `inkline` command only copies and compares files, so the reader, or their agent, sets up Styleframe by the [installation page](../apps/docs/content/docs/01.getting-started/01.installation.md), and the project's package manager installs the packages.
- **The compiler.** [Unframework](https://unframework.dev) compiles every component, so a missing primitive, a new target or a wrong output for one framework is an Unframework change. Inkline's own compiler was removed when the components moved to Unframework, and [ADR-012](./adrs/012-components-compile-with-unframework.md) records why.
- **The styling engine.** Tokens, utilities, modifiers and themes come from [Styleframe](https://github.com/styleframe-dev/styleframe), so a new kind of token or utility is a Styleframe change. The components' recipes live in `@inkline/theme`, built on Styleframe's tokens, utilities and `createUseRecipe`.
- **A runtime layer.** Inkline has no component runtime: each component is plain code for its framework. A plain module it imports, like the [shared positioning](../ui/components/AGENTS.md#shared-positioning), is copied into each package's build. The one exception is [`@inkline/shared`](../ui/shared/AGENTS.md), a dependency of all seven, which holds the state a page has one of: its live region and its stack of open dialogs. Both kinds of module hold only DOM code, so a request for shared runtime behavior across frameworks needs a design first.

## See also

- [architecture.md](./architecture.md): how a `.uf.tsx` component becomes seven framework packages.
- [authoring-components.md](./authoring-components.md): adding or changing a component.
