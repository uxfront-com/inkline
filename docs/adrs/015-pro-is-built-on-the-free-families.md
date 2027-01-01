# ADR-015: Every family is free, and Pro is what we build on them

Date: 2026-12-29 · Status: Accepted
Deciders: Project owner
Supersedes: none · Superseded by: [ADR-016](./016-a-key-follows-its-subscription.md) **in part**: in Decision 5, which answers are kept and for what, and in Decision 7, how the year is counted, only

## Context

Inkline needs to earn money. The owner chose to keep every component family free, under the MIT license, and to sell what's built on top of them: blocks, templates and advanced components, like a Data Table with search, sorting and bulk actions.

What made the decision reasonable, in short:

- **[ADR-014](./014-the-look-is-copied-into-the-project.md) already splits a component in two.** The behavior ships on npm, and the look is copied into the project. A paid component can use the same split.
- **There's no runtime to check a key in.** Inkline ships none, and Astro's package runs no code in the page.
- **Copying the behavior too doesn't hold up.** We built nine of the larger families in seven starter apps both ways, on `30184c70d`. With the behavior in a package, 6 of the 7 apps type-checked. With the behavior copied, 1 of the 7 did.
- **A private npm registry asks a lot of a buyer.** Each package manager reads its key from a different place, and pnpm expands no variable in a project's credentials, so each machine needs a command of its own.
- **A page keeps some state once.** There's one live region and one stack of open dialogs. Two copies gave a page two live regions, and focus didn't go back when a dialog closed.

The owner ruled on 2026-12-29.

## Decision

1. **Every family in `ui/` stays free, under the MIT license.** Pro takes nothing out of it, and a free component never uses a Pro one.
2. **Pro is what's built on the free families.** Its source is in `pro/`, in this repository, under a commercial license of its own. The root `LICENSE` doesn't cover that folder.
3. **Pro behavior ships on public npm,** as `@inkline-pro/<framework>`, under the commercial license. Anyone installs it with no key and no registry setting, so trying it costs nothing. The package holds no look: no styled component, no recipe and no stylesheet.
4. **The key gates only what's copied into a project:** a component's look, a block or a template. One endpoint, `https://pro.inkline.io`, serves them as registry items and reads the key from one header.
5. **Polar issues the keys, and the endpoint asks Polar about each one.** It caches a good answer for one hour.
6. **No check runs in the page.** The license says who needs a key in production, and no code enforces it there.
7. **A key covers a year of updates, and keeps what came out in it.** It gets every version from before that year ended, with no end date. For a later version, the endpoint answers 403 with the day the updates ended and the newest version the key covers.
8. **`inkline add` and `inkline diff` work for both.** The command reads a name from the installed `@inkline/<framework>` first, with no network. It asks the endpoint only for a name that package doesn't have, with the key from `INKLINE_PRO_KEY`. It asks for the version of `@inkline-pro/<framework>` in the project, so the look matches the behavior beside it. It keeps no list of Pro names.
9. **`shadcn add` installs the same Pro items,** through the `@inkline-pro` namespace in `components.json`. It asks for no version, so it gets the newest one the key covers.
10. **`@inkline/shared` holds what both need one copy of:** the state a page shares, and the build settings. It's public, under the MIT license.
11. **Each family lists its own rows for the build scripts,** in its `family.ts`. So a new family, free or Pro, needs no edit to a script.

This adds to ADR-014 and replaces nothing in it.

## Consequences

### Good

- Nobody loses a component they use today.
- You add a Pro component with the command you already use, and a free one still needs no key and no network.
- A project that uses Pro needs no registry setting, and its CI installs packages with no secret. A fresh install keeps working when a key is revoked or the endpoint is down.
- Free and Pro code change in one pull request, and the same checks run on both.
- A new Pro component needs no release of `inkline`.

### Bad

- **The source of Pro is public, so the license protects it and the key doesn't.** Anyone can read it on GitHub and copy it by hand. The key makes the paid way the easy one, and stops nobody who sets out to break the license.
- Nothing tells us when someone uses Pro in production without a license.
- One repository now holds two licenses. A Pro file in a free package would ship under the wrong one, so a check has to keep them apart.
- A revoked key can keep working for up to an hour, since a good answer is cached.
- Polar gives one answer for a mistyped, expired or revoked key, so our message can't say which one it is.
- We have an endpoint to run, and it depends on Polar. While either is down, someone may not be able to copy a Pro component.
- The endpoint has to keep every version it ever served, since a key's versions have no end date.
- After its year, a key can't copy the look for a newer `@inkline-pro/<framework>`. The package still updates from npm, so a project can move past its key without noticing. The command then says which version to install.
- A mistyped name now needs the endpoint before the command can say it doesn't exist. Offline, the command says so and lists the free names.

## Revisit when

- People use Pro without a license often enough to hurt sales. Then a private source or a check in development is worth its cost.
- Polar's outages or its limit on requests keep buyers from copying what they paid for.
- A free component needs a Pro one. Then that component is on the wrong side of the line.
