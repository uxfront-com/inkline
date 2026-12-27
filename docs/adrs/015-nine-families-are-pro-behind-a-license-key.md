# ADR-015: Nine families are Pro, and a license key gates their install

Date: 2026-12-27 · Status: Accepted
Deciders: Project owner
Supersedes: none · Superseded by: none

## Context

Inkline needs to earn money. The owner chose nine component families for a paid tier: Table, Calendar, Date Picker, Time Picker, Tree View, Command Palette, File Upload, Color Picker and Sidebar. The others stay free, under the MIT license.

What made the decision reasonable, in short:

- **[ADR-014](./014-the-look-is-copied-into-the-project.md) already splits each family in two.** The behavior ships on npm, and the look is copied into the project. A paid family has to put both somewhere.
- **There's no runtime to check a key in.** Inkline ships none, and Astro's package runs no code in the page.
- **Copying the behavior too doesn't hold up.** We built the nine families in seven starter apps both ways, on `30184c70d`. With the behavior in a package, 6 of the 7 apps type-checked. With the behavior copied, 1 of the 7 did. The React Date Picker would also put 34 files and 5,859 lines in a project.
- **A page keeps some state once.** There's one live region and one stack of open dialogs. A second copy of either breaks the page: two copies gave two live regions, and focus didn't go back when a dialog closed.
- **Nothing has to migrate.** npm holds only `0.0.0` placeholders of the `@inkline/*` packages.

The owner ruled on 2026-12-26 and 2026-12-27.

## Decision

1. **The nine families are Pro.** They live in a private repository, `inkline-pro`. A free component never uses a Pro one.
2. **Their behavior ships in a gated package,** `@inkline-pro/<framework>`, and their recipes in `@inkline-pro/theme`. The look is copied into the project, as ADR-014 says for the free ones.
3. **The key gates the install, and nothing checks it in the page.** One endpoint, `https://pro.inkline.io`, serves the registry items and the npm packages, and reads the key from one header.
4. **`inkline add` and `inkline diff` work for both tiers.** The command reads a name from the installed `@inkline/<framework>` first, with no network. It asks the endpoint only for a name that package doesn't have, with the key from `INKLINE_PRO_KEY`. So it keeps no list of Pro names.
5. **`shadcn add` installs the same Pro items,** through the `@inkline-pro` namespace in `components.json`.
6. **`@inkline/shared` holds what both tiers need one copy of:** the state a page shares, and the config files both repositories build with. It's public and under the MIT license.
7. **Each family lists its own rows for the build scripts,** in its `family.ts`. The two repositories run the same scripts, so a Pro family can't need an edit to a free one.

This adds to ADR-014 and replaces nothing in it.

## Consequences

### Good

- You add a Pro component with the command you already use, and a free one still needs no key and no network.
- A fix to a Pro component's behavior reaches a project through its package manager, like a free one's.
- A new Pro family needs no release of `inkline`.
- A revoked key is refused on its next request, by the command and by the package manager alike.

### Bad

- Each project that uses Pro needs a registry line and the key for its package manager, in CI too. pnpm expands no variable in a project's credentials, so its readers run a command once on each machine.
- A revoked key also stops a fresh install of a version somebody already paid for.
- A mistyped name now needs the endpoint before the command can say it doesn't exist. Offline, the command says so and lists the free names.
- Inkline has a second repository and an endpoint to run. While the endpoint is down, nobody can install a Pro component.
- Today's sources of the nine stay under MIT in the public history, and anybody can go on using them.
- The state in `@inkline/shared` is a contract between two repositories. A breaking change to it needs a major version of both.

## Revisit when

- A license should last forever. The endpoint then has to keep the versions a buyer paid for open to them.
- Unframework's copied output type-checks in every starter app. Then a Pro item could carry its behavior too, and need no gated package.
- A free component needs a Pro one. Then that family is in the wrong tier.
