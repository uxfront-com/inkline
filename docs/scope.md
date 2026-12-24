# Scope

This page says what Inkline ships today, and what it leaves to the projects it builds on. Use it to tell where a request belongs. It lists boundaries, not a backlog, and we discuss the roadmap in GitHub issues.

## What ships today

Inkline is a UI library. It ships its component families in seven frameworks, styled with Styleframe:

| Package                                                | What it holds                                                                                                                                                                                             |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@inkline/{react,vue,svelte,solid,angular,qwik,astro}` | One package per framework, each with a base entry (`.`), a styled entry (`./styled`) and a stylesheet (`./css`), all with type declarations, and the styled components as registry items (`./registry/*`) |
| `@inkline/components` (private)                        | The `.uf.tsx` sources, their Styleframe recipes, tests and examples                                                                                                                                       |
| `@inkline/theme`                                       | The Styleframe recipes the components use, with the names and options they had in `@styleframe/theme` 3.x                                                                                                 |
| `inkline` ([`tooling/cli`](../tooling/cli/AGENTS.md))  | The command that copies a styled component into a project (`inkline add`) and shows what differs from the installed package (`inkline diff`)                                                              |
| `website` ([`apps/docs`](../apps/docs/AGENTS.md))      | The documentation site                                                                                                                                                                                    |

The families are accordion, alert, avatar, badge, breadcrumb, button, calendar, card, checkbox, combobox, command palette, context menu, date picker, dialog, drawer, dropdown menu, field, field group, hamburger menu, input, link, OTP input, pagination, popover, progress, radio, select, skeleton, slider, spinner, switch, table, tabs, tag, tag group, textarea, toast, toggle group, tooltip and tree view, under [`ui/components/src/components/`](../ui/components/src/components/). The packages export components, and one function: `toast()`, with its four types, which raises a toast in the Toaster from anywhere. Astro's package has no `toast()`, since it runs no code in the page. Each framework package depends only on its framework and `@styleframe/runtime` at runtime, and its base entry needs no `@styleframe/runtime`. All but Astro's also depend on `@floating-ui/dom`, which places the Combobox's panel, the Context Menu, the Dropdown Menu, the Popover, the Date Picker's calendar, the Select's panel and the Tooltip. [architecture.md](./architecture.md) explains how a component becomes the seven packages.

## Left to other projects

Some requests belong to the projects Inkline builds on, so we route them there:

- **Project setup.** The `inkline` command only copies and compares files, so the reader, or their agent, sets up Styleframe by the [installation page](../apps/docs/content/docs/01.getting-started/01.installation.md), and the project's package manager installs the packages.
- **The compiler.** [Unframework](https://unframework.dev) compiles every component, so a missing primitive, a new target or a wrong output for one framework is an Unframework change. Inkline's own compiler was removed when the components moved to Unframework, and [ADR-012](./adrs/012-components-compile-with-unframework.md) records why.
- **The styling engine.** Tokens, utilities, modifiers and themes come from [Styleframe](https://github.com/styleframe-dev/styleframe), so a new kind of token or utility is a Styleframe change. The components' recipes live in `@inkline/theme`, built on Styleframe's tokens, utilities and `createUseRecipe`.
- **A runtime layer.** No Inkline runtime ships in the output. Each component is plain code for its framework, and a plain module it imports, like the [shared positioning](../ui/components/AGENTS.md#shared-positioning), is copied into each package's build. A module like that holds only DOM code, so a request for shared runtime behavior across frameworks needs a design first.

## See also

- [architecture.md](./architecture.md): how a `.uf.tsx` component becomes seven framework packages.
- [authoring-components.md](./authoring-components.md): adding or changing a component.
