# @inkline/components

The **single source of truth** for every Inkline component. Each component is written once as a `.uf.tsx` file here, and [Unframework](https://unframework.dev) compiles it to the seven framework packages (`@inkline/react`, `@inkline/vue`, …). This package is private (`"private": true` in [`package.json`](./package.json)) and is never published.

If you're reading this because you wanted to change a React (or Vue, or …) component: stop. Edit its `.uf.tsx` file under `src/components/` here, then build again.

For the walkthrough, see [docs/authoring-components.md](../../docs/authoring-components.md). For the language, see [Unframework's documentation](https://unframework.dev/docs).

## Layout

```
ui/components/
├── unframework.config.ts  # Targets, the Angular toolchain, the test and preview servers' Vite config
├── unframework.registry.config.ts # The registry's build: each styled component imports its base from @inkline/<framework>
├── vitest.config.ts       # `unframework test`'s cases: everything under test/, and how `--shard` splits them
├── styleframe.config.ts   # Styleframe (design tokens) config
├── tsconfig.json          # Type-checks the sources with Unframework's JSX types
├── wrangler.json          # The inkline-preview Worker, which serves preview/ as static assets
├── scripts/
│   ├── recipes.ts         # Writes src/recipes.ts from the *.styleframe.ts files
│   ├── styleframe-types.ts # Writes .styleframe/, the types of virtual:styleframe
│   ├── barrels.ts         # Splits each target's barrel into index.ts (base) and styled.ts, with Angular's slot directives and the types an app writes its data in
│   ├── registry.ts        # Writes dist/registry/, a registry item for each styled component and framework
│   ├── api-report.ts      # Checks and writes each framework package's API report (ui/<framework>/test/api.json)
│   ├── case-shards.ts     # Splits `test:targets --shard` by case, so all of a case's targets run in one shard
│   └── preview-deploy.ts  # Deploys the eight previews, each to its own Worker
├── src/
│   ├── recipes.ts         # Generated: each recipe's props type
│   ├── announcer/announcer.ts # The page's one live region, for what a component says out loud
│   ├── floating/position.ts # Places an overlay beside its trigger, for every family that has one
│   ├── list/              # What a list of options shares: the typeahead, the listbox's rows and highlight, and a text field that narrows it
│   └── components/<name>/
│       ├── types.ts                          # The family's props types
│       ├── headless/I<Name>Base.uf.tsx       # Behaviour, no styling
│       ├── styled/I<Name>.uf.tsx             # Composes the headless parts, with the recipes
│       ├── styled/I<Name>.styleframe.ts      # The family's recipes
│       └── examples/<Example>.example.uf.tsx # What `unframework visual` and `preview` render
├── test/<name>/<case>/    # One case per component: its spec, a harness parent, case.json, __expected__/
├── .styleframe/           # Generated: Styleframe's declarations, which type virtual:styleframe
├── dist/<target>/         # Generated: Unframework's output for each target
├── dist-registry/<target>/ # Generated: the registry's build, which registry.ts reads
├── dist/registry/<target>/ # Generated: the registry items, <name>.json, and their index.json
├── preview/               # Generated: the full static preview, which `pnpm preview:build` combines from the seven below
└── preview-<framework>/   # Generated: one framework's static preview, from `pnpm preview:build:<framework>`
```

`pnpm build` writes each target's tree to `dist/<target>`, and each `ui/<framework>` package builds from it. It also writes each styled component as a registry item, in shadcn's format, to `dist/registry/<target>`, and each package ships its target's items. Never hand-edit `dist/`.

## Commands

```bash
pnpm build          # scripts/styleframe-types.ts, then unframework build, scripts/barrels.ts and pnpm registry
pnpm registry       # the registry items alone: unframework build with unframework.registry.config.ts, then scripts/registry.ts
pnpm dev            # unframework preview: every example and component on every target
pnpm preview:build  # the same preview as static sites: one per target in preview-<framework>/, then all seven combined in preview/
pnpm preview:build:<framework>  # one target's site only, in preview-<framework>/
pnpm preview:combine  # the full preview alone, from the seven preview-<framework>/ folders
pnpm preview:deploy --dry-run  # checks the Worker each of the eight sites deploys to, and deploys nothing
pnpm test:recipes   # node --test: no example sets an inline style, each styled component has a numbered anatomy example, src/recipes.ts is current, .styleframe/ declares virtual:styleframe, the barrel split and the API report diff work, each registry item holds everything its files import, a shard keeps a case whole, and each preview deploys to its own Worker. It reads the items `pnpm registry` writes
pnpm test:targets   # unframework test: every case on every target, in Chromium and on the server
pnpm visual         # unframework visual: every example on every target, compared with the reference
pnpm api:check      # each framework package's API, from its build, compared with its test/api.json
pnpm api:update     # writes each framework package's test/api.json from its build
```

`test:targets` and `visual` drive Playwright's Chromium: install it once with `pnpm exec playwright install chromium`. When a component's output changes on purpose, run `pnpm test:targets --update`, then review every file it writes under `test/*/*/__expected__/`. Those files are what every target is held to.

While you work on one family, narrow the run:

```bash
pnpm test:targets -- test/button                   # one family's browser cases on every target, without its server render
pnpm test:targets --target react -- test/button    # the same, on one target
pnpm test:targets --update -- test/button          # rewrite one family's browser expectations; a changed case also needs the ssr:* line below
pnpm test:targets --update -- --project 'ssr:*'    # rewrite the server-render expectations, which a family's path leaves out
pnpm visual --target react                         # one target's examples, compared with the reference
```

- `--update` refuses to run while `CI` is set ("CI never writes artefacts"), so unset it for an update.
- A second full `test:targets` run in one checkout fails about 130 server-render cases on React and Solid, because Vitest's cache in `node_modules/.vitest-cache`, at the repository's root, goes stale between runs. Delete it before each full run, as the gate in the root [`AGENTS.md`](../../AGENTS.md) does.
- `test:targets` sets `UF_FRAMES=real`, so the pages run the browser's own animation frames. `@unframework.dev/testing` 0.4.0 runs them on a frame clock by default, and under it the cases that check the live region after a Button starts loading or a Textarea's form resets capture an empty region on every target. A bare `unframework test` runs the clock.
- `pnpm test:targets -- --shard=<index>/<count>` runs one part of the cases, as CI does. [`scripts/case-shards.ts`](./scripts/case-shards.ts) splits them by case, where Vitest's own split can separate a target from the reference it's compared with, which skips the comparison and still passes.

## Examples and the preview

Each `examples/<Example>.example.uf.tsx` takes no props, and its default export carries a doc comment with the family's category, like `/** @category Components/Actions/Button */`. The preview groups the examples by it, and takes each title from the file name without the family's name, so `ButtonColors` is `Colors`. An example lays itself out with Styleframe's utility classes, never an inline `style`: `docs/authoring-components.md`, "Examples", has the rule. The comment's text, if any, is the description the preview shows, and `@title` and `@order` override the title and the place in the list. Unframework's [preview page](https://unframework.dev/docs/tooling/preview) has the rules.

Each styled component also ships an anatomy example, `examples/<Name>Anatomy.example.uf.tsx`, and Open Components embeds it as the component's anatomy. It draws the component at a large size, in a state that shows every part, with a numbered marker on each part.

The parts are the root, each `data-slot` the component renders in that state, and the focus ring where the recipe draws one. A piece the recipe paints without an element, like the Radio's dot, is described in the part it's painted on.

The doc comment lists the parts one per line, as ` * 1. **Name** — description`, numbered as the markers and before `@category`. Open Components copies that list, so the names and the order live here.

`pnpm test:recipes` fails when a styled component has no anatomy example and no reason in `NO_ANATOMY` in [`scripts/examples.test.ts`](./scripts/examples.test.ts), when the list and the markers don't both count from 1 to n, or when a class names a left or a right side and its marker isn't in `PHYSICAL_MARKERS` there, since the diagram would break in RTL. [`ButtonAnatomy`](./src/components/button/examples/ButtonAnatomy.example.uf.tsx) is the model, and `docs/authoring-components.md`, "Examples", says how to draw one.

`pnpm preview:build` writes eight static sites, and builds each target once. It runs the seven `preview:build:<framework>` scripts, four at a time, and each writes one framework's preview to `preview-<framework>/`. Each script also copies [`preview.headers`](./preview.headers) into its folder as `_headers`, which Cloudflare reads. Then `pnpm preview:combine` combines the seven by path into the full preview, `preview/`, with a copy of each under `references/<framework>/`. A target that fails to build, or a missing folder, stops it before it writes the full preview. Git ignores all eight folders.

Each site has a Worker of its own on Cloudflare:

| Worker                        | Serves                    | Wrangler config                                                        | Folder                 |
| ----------------------------- | ------------------------- | ---------------------------------------------------------------------- | ---------------------- |
| `inkline-preview`             | Every target side by side | [`wrangler.json`](./wrangler.json)                                     | `preview/`             |
| `inkline-preview-<framework>` | One target                | `ui/<framework>/wrangler.json`, like [React's](../react/wrangler.json) | `preview-<framework>/` |

The seven framework Workers are `inkline-preview-react`, `inkline-preview-vue`, `inkline-preview-svelte`, `inkline-preview-solid`, `inkline-preview-angular`, `inkline-preview-qwik` and `inkline-preview-astro`. The full preview is at `https://preview.inkline.io`, and each framework's at `https://<framework>.preview.inkline.io`.

One Workers Build deploys all eight, from the Git repository. It's the `inkline-preview` Worker's, with `ui/components` as its root directory, and the seven framework Workers have no build of their own. On `main` it runs `pnpm preview:build`, then `pnpm preview:deploy` as its deploy command. [`scripts/preview-deploy.ts`](./scripts/preview-deploy.ts) first checks that the full preview will be able to read each framework's site and change its props, and which Worker each of the eight would reach, with a dry run. Then it deploys the seven, composes `preview/` again and deploys it last. One target that fails to build keeps all eight sites as they were. `pnpm preview:deploy --dry-run` runs only the checks. Without the flag it deploys to production, so leave that to the Workers Build.

The full preview is composed in two ways:

- **In production, by URL.** `preview:deploy` composes it from the seven live addresses once they're deployed. The page reads each framework's `preview.json` as it loads, so it shows what each `https://<framework>.preview.inkline.io` has deployed at that moment, and holds no copies. When a site is down, the page names it and shows the others.
- **In a pull request, in CI and on your machine, by path.** `preview:build` copies the seven sites it just built, so the full preview shows that commit's components.

Two settings let the production page use a framework's site. `preview.headers` sends `Access-Control-Allow-Origin` with `preview.json`, so a page on another origin can read it. `preview.shells` in [`unframework.config.ts`](./unframework.config.ts) lists `https://preview.inkline.io`, the one page that may change an example's props and show the components.

A deploy can take a moment to reach every location, so `preview:deploy` tries a site it can't use again for up to a minute. If the site still can't be used, the script deploys the full preview anyway, then fails the build and names the framework. If none of the seven can be used, the full preview stays as it was.

A pull request gets a preview URL for the full preview only, while preview builds are on for `inkline-preview`. CI's `Build Preview` job runs `preview:build` on every pull request that changes more than guides, then the dry run, and keeps the full preview as the `preview` artifact.

A new framework needs a `preview:build:<framework>` script that also copies `preview.headers`, a `--reference` in `preview:combine`, a `wrangler.json`, its name in `FRAMEWORKS`, in [`scripts/api-report.ts`](./scripts/api-report.ts), and `<framework>.preview.inkline.io` as its Worker's domain in Cloudflare. Its name in `FRAMEWORKS` is what adds it to the production preview by URL. `pnpm test:recipes` fails when the scripts, the configs and `FRAMEWORKS` disagree, and the dry run fails when a site lacks the header.

To look at one example on one target, build that framework's preview, serve `preview-<framework>/` statically and open `embed.html?example=src/components/<family>/examples/<Example>&target=<framework>` under it, like `embed.html?example=src/components/button/examples/ButtonDefault&target=react`. `pnpm visual` writes its report to `.unframework/visual/report.html`.

This package has no `test` script, so the repository's `pnpm run test` doesn't run the browser tests. `pnpm run ready` runs `test:recipes`, `test:targets` and `api:check` after it.

## Headless and styled

Every family ships in two layers:

- **`headless/I<Name>Base.uf.tsx`**: structure, slots, props, models and events, with no design tokens and no recipe classes. This is what a consumer swaps in to ship their own styling.
- **`styled/I<Name>.uf.tsx`**: composes the family's headless parts and gives each the class its recipe returns, imported from `virtual:styleframe`. A parent's `class` falls through to a component's root element.

One styled component composes all of a family's parts: [`src/components/input/`](./src/components/input/) is the model, where [`styled/IInput.uf.tsx`](./src/components/input/styled/IInput.uf.tsx) composes the shell, the control, the leading and trailing parts and the actions.

Props types live in each family's `types.ts`, a plain module every output copies, since Vue's compiler can't read a props type from another component's file. A recipe's props are typed from [`src/recipes.ts`](./src/recipes.ts) with `Pick`, like `Pick<ButtonRecipeProps, "color" | "variant" | "size">`: Unframework passes `virtual:styleframe` through only for the recipe functions a `class` calls.

## Shared positioning

[`src/floating/position.ts`](./src/floating/position.ts) places an overlay beside another element and keeps it there, with [Floating UI](https://floating-ui.com). The Tooltip, the Popover, the Date Picker and the Color Picker through it, the Dropdown Menu, the Context Menu, the Select, the Combobox, the Navigation Menu and the Time Picker use it, and it's there for every overlay after them. It only positions, so opening, closing, focus and `Escape` stay in each family, where the standard says something different for each one.

| Export                                        | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `startPosition(reference, floating, options)` | Places `floating` beside `reference`, follows it as the page scrolls and resizes, flips to the opposite side when there's no room, or above or below when neither side has any, slides to stay inside the viewport and is never wider than it. Returns the function that stops it                                                                                                                                                                                                                                                                                                                                                                      |
| `PositionOptions`                             | `placement`, then `offset`, the gap in pixels (0), `padding`, the space kept from the viewport's edge (0), `arrow`, the element that points at the reference, `fitHeight` (`false`), for an overlay whose content scrolls, `align`, `"start"` to line the element up with the reference's start edge in its text direction, kept after a flip, where it's centered without it, and `matchWidth` (`false`), to keep the element at least as wide as the reference, like the Select's panel under its field, and `cover` (`false`), to flip over the reference on either axis or slide over it, for a menu at the pointer. Leave `fitHeight` out with it |
| `PointReference`                              | What `startPosition` takes in place of an element, for a point: its `getBoundingClientRect()`, and the `contextElement` it's on, which it follows and takes its text direction from. The Context Menu places its menu at the pointer with one                                                                                                                                                                                                                                                                                                                                                                                                          |
| `physicalSide(placement, direction)`          | The side a placement means in a text direction: `start` and `end` are mirrored in RTL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Placement`, `Side`                           | `"top"`, `"bottom"`, `"start"` or `"end"`, which is what a component's prop takes, and `"top"`, `"bottom"`, `"left"` or `"right"`, which is where it ended up                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

Call `startPosition` right after you show the element, since a hidden one has no size. The element has to be `position: fixed`, as one with `popover` is.

The function writes the element's `left` and `top`, `data-side` with the side it's on after any flip, and the arrow's own `left` or `top`, so the arrow keeps pointing at the reference as the element slides. Your CSS draws the arrow on the edge `data-side` names, as the Tooltip's and the Popover's recipes do.

With `fitHeight`, the element is never taller than the room on its side, and grows back once there's more. When no side fits it, it opens above or below, wherever there's more room. Your CSS scrolls its body, as the Popover's recipe does, and the element keeps what people had scrolled to each time it's placed. The Tooltip leaves it off.

Five rules come with it, and a build or a test fails without most of them:

- **Import it without an extension,** like `"../../../floating/position"`. With `.ts`, Angular's build fails (`TS5097`). A type-only import keeps its `.ts`.
- **Pass it no function from a component.** Unframework refuses a component's callback in a module call (`UF2024`), since Qwik can't serialize it. Listen to the element's own events in the component instead, as the Tooltip does with `beforetoggle`.
- **Keep the stop function in a setup `let`,** when a component calls `startPosition` itself. A `ref` can't hold a function (`UF2021`), and `onUnmounted` can't read a template ref (`UF2026`). The Tooltip, the Popover, the Dropdown Menu, the Context Menu, the Select, the Combobox and the Navigation Menu each keep theirs in a `layer.ts`, like [the Tooltip's](./src/components/tooltip/layer.ts).
- **`@floating-ui/dom` is in `optimizeDeps.include`** in [`unframework.config.ts`](./unframework.config.ts). Without it, Astro's first test run fails.
- **`@floating-ui/dom` is `external`** in each framework package's `vite.config.ts`, and one of its `dependencies`. Without `external`, the build still passes, and every package ships a copy of it.

On Astro, a component's setup runs on the server only, so nothing calls the module there, and [`ui/astro`](../astro/AGENTS.md) leaves it out of its build.

On React, `onBeforetoggle` and `onToggle` in a template never fire unless the element renders with `popover`. [`IPopoverBase`](./src/components/popover/headless/IPopoverBase.uf.tsx) renders it, so its `onToggle` is in the template. [`ITooltipBase`](./src/components/tooltip/headless/ITooltipBase.uf.tsx) sets `popover` from a script, so it adds its listener in `onMounted`.

## Typing to move through a list

[`src/list/typeahead.ts`](./src/list/typeahead.ts) holds what's been typed, so people type the start of a label and land on it. The Dropdown Menu, the Context Menu, the Select and the Tree View use it. The Combobox and the Time Picker don't, since letters are their text field's own. It knows nothing about the list, so each component passes its own labels, and moves focus or the active option itself.

| Export                                | What it does                                                                                                                                                                                                                             |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createTypeahead()`                   | Returns a `Typeahead` for one list. Keep it in a setup `let` or a `layer.ts`, as the Dropdown Menu does                                                                                                                                  |
| `find(key, labels, from, reachable?)` | The index the letter `key` moves to from `from`, or `undefined`. Letters within `TYPEAHEAD_PAUSE` of each other add up, one letter again and again moves through the labels that start with it, and it wraps. `reachable` skips an index |
| `typing()`, `reset()`                 | Whether text is being typed, so a `Space` belongs to it and doesn't run an item, and forgetting it, like on close                                                                                                                        |
| `TYPEAHEAD_PAUSE`                     | `500`, the pause in milliseconds that starts a new search                                                                                                                                                                                |

Call `find` only for a single printable character with no `Ctrl`, `Alt` or `Meta`, so a shortcut reaches the page. Its tests are in [`test/list/typeahead/`](./test/list/typeahead/).

[`src/list/listbox.ts`](./src/list/listbox.ts) holds what a list of options shares, for the Select, the Combobox and the Command Palette. It knows nothing about the markup or focus either:

| Export                            | What it does                                                                                                                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ListboxItem`                     | An option, a group of options with its label, or a separator, in the order the list draws them                                                                                                  |
| `listboxSections(items, base)`    | The list as the sections its markup draws, each option with its id. The ids come from `base`, the control's `id` or `name`, and the positions, so the server and the browser give the same ones |
| `listboxRows(items, base)`        | Each option in order, with its id, `<base>-option-<n>`, and its section's index                                                                                                                 |
| `moveHighlight(rows, from, step)` | The enabled row `step` rows from `from`, skipping disabled ones and stopping at the ends. With no `from`, `1` is the first enabled row and `-1` the last                                        |

A listbox and a menu move differently, so keep them apart. The Select's highlight stops at the ends, where the Dropdown Menu's focus wraps. `PageUp` and `PageDown` move the Select's highlight ten rows. A letter on the Select's closed field opens its panel on the option it lands on. The Select keeps focus on its button and points at the highlighted option with `aria-activedescendant`, where the Dropdown Menu moves focus to each item. The Combobox keeps focus in its text field the same way, and highlights nothing while people type. Its tests are in [`test/list/listbox/`](./test/list/listbox/).

[`src/list/filtering.ts`](./src/list/filtering.ts) holds what a text field that narrows a list does in the page, for the Combobox, the Command Palette and the Time Picker. Their own suites test it:

| Export                        | What it does                                                                                                                      |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `isComposing(event)`          | Whether an input method took the key, like the `Enter` that ends a word                                                           |
| `stepOf(event)`               | How many rows the key moves the highlight: `1` for `ArrowDown`, `10` for `PageDown`, below zero for up, and `0` for any other key |
| `countSoon(element, message)` | Announces `message()` once typing pauses, and returns what calls it off. Call that for the next key, and in `onUnmounted`         |
| `showOption(option)`          | Scrolls the list just enough to show the highlighted option                                                                       |

## A code that's cleaned as it goes in

[`src/components/otp-input/code.ts`](./src/components/otp-input/code.ts) holds what an OTP Input's field does with each edit, for the headless pair. `IOtpInputBase` calls `connectCode` with its root, and `IOtpInputControlBase` calls `settleCode` with the value as it mounts and as it changes. Three things in it look odd, and a target breaks without each:

- **It listens on the window, in the capture phase,** so the `input` a framework hears already holds the clean code. Qwik hears every event from the document, so on the root it would run too late, and a Qwik app would read what's still to clean. When it changes what's typed, it stops that event and fires another.
- **It writes with the setter on `HTMLInputElement.prototype`,** since React replaces the one on the element and hears nothing set through it.
- **`settleCode` skips a value people have just typed.** Qwik's watcher runs in the middle of an edit, and writing the value back there loses the caret and `complete`.

Its tests are in [`test/otp-input/otp-input-code/`](./test/otp-input/otp-input-code/).

## What a menu shares

[`src/list/menu.ts`](./src/list/menu.ts) moves focus between a menu's items, runs them and closes the menu as one runs, for the Dropdown Menu and the Context Menu. It knows nothing about what opens the menu or where it goes. Each family's `layer.ts` does that part, hands it an `ItemsMenu` and closes the menu when it calls `dismiss`.

| Export                                  | What it does                                                                                                                 |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `ItemsMenu`                             | A menu's element, its `trigger`, the element that gets focus back, its `typeahead`, and `dismiss(reason)`                    |
| `connectItems(menu, signal)`            | Adds the listeners for the arrow keys, `Home`, `End`, typing, `Tab`, `Escape` and pointing at an item, until `signal` aborts |
| `closeFromItem(item)`                   | Closes the item's menu before the item's action runs, so an item needs no menu of its own to call                            |
| `closeOtherMenus(element)`              | Closes every other open menu, as a press outside does, so one is open at a time                                              |
| `focusFirst(menu)`                      | Moves focus to the first item, for a menu that's just opened                                                                 |
| `isMenuOpen`, `activeElement`, `itemOf` | Whether it's showing, what has focus, inside a shadow root too, and the item an event is in                                  |
| `onKeydown(menu, event)`                | What the keys do, for a menu that also gets keys from its trigger, as the Dropdown Menu does                                 |
| `itemProblems(element)`                 | What's wrong with the items, for a warning in development                                                                    |

The Context Menu's items are the Dropdown Menu's own components, so a change to an item is a change to both menus, and both families' cases run on it. In the styled one, the panel has the `dropdown-menu` class beside its own, since the items' styles look for it. Three rules hold in [its `layer.ts`](./src/components/context-menu/layer.ts):

- **Listeners that swallow a press or `Escape` go on the window, in the capture phase.** Qwik runs an element's handlers from the document, before a listener added there later.
- **Focus goes back before the menu hides.** The browser throws when a Tooltip opens while another popover is hiding, and the thing's button can have one.
- **It keeps no list of its things.** It looks for the area and the `data-context-value` around the press each time, so things added later work.

Its tests are in [`test/context-menu/`](./test/context-menu/), and they press the real right button. Playwright's own touch can't hold, so a long press goes through Chrome's debugging protocol.

## What overlays and live regions share

**The live region.** [`src/announcer/announcer.ts`](./src/announcer/announcer.ts) keeps the one polite live region on the page, and a Button that starts loading, a Textarea's count, the Toaster, a Combobox's results, a Time Picker's times, a Command Palette's results and pages, a Table's sort and its rows, a Pagination's new page, a Tag Group that loses a tag, a Tree View whose branch has loaded, a Carousel people move with a button or a key, a File Upload's files, a polite Alert and a polite Empty State all speak through it. Screen readers hear nothing outside an open modal dialog, so each call puts the region in the open `<dialog>` closest to the focused control, or the one around the component, or else in `<body>`. Each message is a node of its own, kept for 5 seconds in a region that isn't atomic, so two messages in a row are both heard. A message for a region added or moved less than 100 ms before waits out the rest, since NVDA and JAWS miss text that arrives with its region, and the ones that wait go in together, in order. So a test reads the region's text with `expect.poll`, and empties the region after each test. A component hands it one of its own elements:

| Export                      | When to call it                                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `prepareAnnouncer(element)` | Before there's something to say, like on focus, since screen readers miss a region that arrives with its text                                                            |
| `announce(element, text)`   | When there's something to say                                                                                                                                            |
| `releaseAnnouncer(element)` | In `onUnmounted`, and for the old element after registering a new one in its place, like the Button's label when it becomes a link. The last to leave removes the region |

**The Toaster.** [`toast/toast.ts`](./src/components/toast/toast.ts) holds every toast in the page and the `toast()` function each package exports, outside any component, so a call from anywhere reaches the Toaster in the layout. [`toast/stack.ts`](./src/components/toast/stack.ts) does what a Toaster does in the page, with no framework in it, and moves its stack and the live region into the modal `<dialog>` on top while one is open. Only the stack's `<section>` moves, never the component's root. Types a component uses go in `types.ts`, never `stack.ts`, or Astro's package build fails on the announcer import.

**The Tag Group.** [`tag-group/removal.ts`](./src/components/tag-group/removal.ts) does what a Tag Group does in the page when a tag goes, with no framework in it: which remove button was pressed, where focus goes once the tag has left the list, and what the live region says. Only [`ITagGroupBase`](./src/components/tag-group/headless/ITagGroupBase.uf.tsx) imports it, and only from its hooks, since Astro's package leaves the announcer out. The label templates the markup fills on every target sit apart, in `tag-group/label.ts`.

**The Avatar Group.** [`avatar-group/focus.ts`](./src/components/avatar-group/focus.ts) keeps focus in the group when the face, the name or the count that has it goes away, with no framework in it. Only [`IAvatarGroupBase`](./src/components/avatar-group/headless/IAvatarGroupBase.uf.tsx) imports it, and only from its hooks. It watches the markup, since the app changes the people and the group hears of it only once they've gone. Who shows, how many don't and what the count says sit apart, in `avatar-group/people.ts`, which goes to every target, Astro included. The headless `popup` slot gets only an `id`, never the hidden people, since Solid would draw an open panel again and close it.

**The Combobox.** [`combobox/layer.ts`](./src/components/combobox/layer.ts) does what a Combobox does in the page, with no framework in it: the keys, the highlight, settling the text, the form's reset and the messages. Only [`IComboboxBase`](./src/components/combobox/headless/IComboboxBase.uf.tsx) imports it. It changes nothing the component draws, and tells it with an event on the root for the value, the text, the highlight and a new value. [`combobox/match.ts`](./src/components/combobox/match.ts) says which options match, for the markup and the keys alike, so it goes to every target, Astro included. Its data, its options' markup and its look are the Select's, from `select/value.ts` and the Select's recipe, which its root wears with its own. So `RECIPES` in [`scripts/registry.ts`](./scripts/registry.ts) sends the Select's recipe file along with it.

**The Alert.** [`alert/spoken.ts`](./src/components/alert/spoken.ts) reads what a polite Alert says from what it shows, each block as a sentence of its own, with no framework in it. Only [`IAlertBase`](./src/components/alert/headless/IAlertBase.uf.tsx) and [`IEmptyStateBase`](./src/components/empty-state/headless/IEmptyStateBase.uf.tsx) import it, and only from `onMounted`, so each speaks once, as it appears. An `assertive` one doesn't use the region: `role="alert"` on its content does the job without a script. The Alert never removes itself or moves focus, since both are the app's to do.

**The Empty State.** A polite one says its heading and its text through the Alert's `spoken.ts`, never its actions. New words in one that's showing aren't said, so an app gives a second search that finds nothing a key of its own. In a Table's `empty` slot it has no `announce`, since the Table says `emptyLabel`. It never moves focus: [`EmptyStateFocus`](./src/components/empty-state/examples/EmptyStateFocus.example.uf.tsx) shows both moves an app makes. Its own recipe keeps it centered in the part of a wide Table people see, by where the message sticks, so the Table's recipe has nothing about it. Don't make the Table's scroll region a size container for that: a parent as wide as what's in it would shrink the Table to nothing.

**The Command Palette.** [`command-palette/layer.ts`](./src/components/command-palette/layer.ts) does what a palette does in the page, with no framework in it: the shortcut, the keys, the pages, the messages, and running a command once the Dialog has closed and given focus back. It holds what people have done, so an `Enter` right after the last letter runs what matches all of the text, drawn or not. [`view.ts`](./src/components/command-palette/view.ts) works out the list from that, for the markup and the keys alike, and [`rank.ts`](./src/components/command-palette/rank.ts) says which commands match and in what order. Both go to every target, Astro included. Only [`ICommandPaletteControlBase`](./src/components/command-palette/headless/ICommandPaletteControlBase.uf.tsx) imports the layer. It's apart from `ICommandPaletteBase`, whose root is the Dialog, since Qwik adds a hidden `<script>` beside a component that runs code once mounted and has no element of its own.

**The Pagination.** [`pagination/range.ts`](./src/components/pagination/range.ts) works out the row from any numbers it gets, and goes to every target, Astro included. [`pagination/press.ts`](./src/components/pagination/press.ts) reads which page a click asks for. Only [`IPaginationBase`](./src/components/pagination/headless/IPaginationBase.uf.tsx) listens, on its root, so items drawn in its default slot work like its own. It notes a press on the click's way down and changes the page on its way back up, so a listener on the root hears the last press too. It announces only pages people asked for, by keeping what they pressed, since Safari gives a clicked button no focus. When a target moves the focused page's element, it gives the focus back. The styled one draws the items itself, since a slot with props for each item would draw them again on Solid, and they'd lose their focus.

**The Slider.** [`slider/slider.ts`](./src/components/slider/slider.ts) does what a Slider does in the page beyond its native range inputs, with no framework in it: it keeps a range's thumbs apart, evens out `Left` and `Right` between browsers, puts the first values back on a form's reset, and says once when a change has ended. The page has the last word: after each move or a new scale, `ISliderBase` writes the page's values back to the inputs, and `commit` waits for that, so the thumb, the form and `commit` never hold a value the page capped or refused. Only [`ISliderBase`](./src/components/slider/headless/ISliderBase.uf.tsx) imports it. It writes to an input only when the value differs, since WebKit fires no `change` after a drag a script wrote to, and never listens to `pointercancel`, which Chrome sends when a swipe turns into a scroll. [`slider/value.ts`](./src/components/slider/value.ts) holds the arithmetic, for the markup and the page alike, so it goes to every target, Astro included. The inputs are invisible, and the Slider's recipe draws the parts around them from `--slider--start` and `--slider--end`, so change how big a thumb's target is in the recipe alone.

**The Calendar.** [`calendar/dates.ts`](./src/components/calendar/dates.ts) holds the date math, in ISO strings and UTC, with `Intl` and no date library: the months of every calendar system but the Chinese one, and the first day of the week by region, from a table, since a server's `Intl` and a browser's can disagree. It's the Open Components reference's own, so fix a date bug there too. [`calendar/state.ts`](./src/components/calendar/state.ts) works out what shows from the props: each day's name and state, the tab stop, and what a press does. Both go to every target, Astro included. [`calendar/layer.ts`](./src/components/calendar/layer.ts) does what the Calendar does in the page, the keys, focus and messages, and only [`ICalendarBase`](./src/components/calendar/headless/ICalendarBase.uf.tsx) imports it, from its hooks. Two things keep focus on a picked day: the list of weeks holds nothing that changes as people pick, so no button is built again, and the month shown is a state of its own, which a pick never changes.

**The Date Picker.** It's the Popover around the Calendar, with a text input for each date. [`date-picker/parse.ts`](./src/components/date-picker/parse.ts) reads and writes a date in a language's own order, digits and calendar system. It's the Open Components reference's own, so fix a reading bug there too. [`date-picker/state.ts`](./src/components/date-picker/state.ts) works out what the field shows from the props and the text: its line, its error and its ISO value. [`date-picker/layer.ts`](./src/components/date-picker/layer.ts) does what it does in the page, and only [`IDatePickerBase`](./src/components/date-picker/headless/IDatePickerBase.uf.tsx) imports it, from its hooks. Until the script runs, each input is `<input type="date">` with a `name`, and that's all Astro has. Then it's a text input, a hidden input carries the ISO date, and [`date-picker/early.ts`](./src/components/date-picker/early.ts) keeps a date people chose before that. The typing listeners are closures inside `onMounted`, since a component's own function compiles to an async one on Qwik, and a fast typist gets ahead of it. A component can call a recipe only in a `class`, so [`styled/fieldClass.ts`](./src/components/date-picker/styled/fieldClass.ts) calls the field's, and the base takes it in `classes`, an object. A string prop there would get a control in the preview, which then clears it.

**The Time Picker.** It's a text input with a list of times, like the Combobox's, whose field wears the Select's and the Combobox's recipes, so `RECIPES` in [`scripts/registry.ts`](./scripts/registry.ts) sends both files along with it. [`time-picker/parse.ts`](./src/components/time-picker/parse.ts) reads and writes a time in a language's own clock and digits. It's the Open Components reference's own, so fix a reading bug there too. [`time-picker/state.ts`](./src/components/time-picker/state.ts) works out what the field and the list show from the props and the text. [`time-picker/layer.ts`](./src/components/time-picker/layer.ts) does what it does in the page: the list and its keys, what the form reads, and the reset. Only [`ITimePickerBase`](./src/components/time-picker/headless/ITimePickerBase.uf.tsx) imports it, and only from its hooks. As in the Date Picker, the input is the browser's `<input type="time">` until the script runs, and always on Astro, [`time-picker/early.ts`](./src/components/time-picker/early.ts) keeps a time people entered before that. The base reads it in its setup, and again once it has mounted, since Qwik runs the setup on the server alone ([`ui/qwik/test/resume.test.ts`](../qwik/test/resume.test.ts) checks it). [`styled/fieldClass.ts`](./src/components/time-picker/styled/fieldClass.ts) calls the field's recipes. Each `Intl` clock is written with `h12` or `h23`, never the language's own hours, so noon and midnight never read as 0.

**The Color Picker.** It's a text field for a color, and the Popover around a panel: the square, two of the Slider's own tracks, the eyedropper and the swatches. [`color-picker/color.ts`](./src/components/color-picker/color.ts) reads, writes and names a color. It's the Open Components reference's own, so fix a reading bug there too. [`color-picker/state.ts`](./src/components/color-picker/state.ts) works out what the field and the panel show from the props and the text. [`color-picker/layer.ts`](./src/components/color-picker/layer.ts) does what they do in the page, and only the two headless components import it, from their hooks. The panel holds hue, saturation, brightness and opacity, since hex can't say the hue of a gray. The panel tells the field about a color with an event on its root, and the field alone writes the value. Until the script runs, the field is `<input type="color">`, or a text field where that one can't hold the value, and that's all Astro has. [`color-picker/early.ts`](./src/components/color-picker/early.ts) keeps a color people chose before that. Each track passes the Slider its thumb through the `parts` slot, so it has no `track` or `fill` part. Angular puts an element around each component, so no selector in the recipe goes from the root to the panel with a child combinator.

**The File Upload.** It's a native `<input type="file">` with a Button in front of it, and the input holds the files its form sends. [`file-upload/state.ts`](./src/components/file-upload/state.ts) works out what it shows, takes and says, with no DOM in it. The checks and the words are the Open Components reference's own, so fix a bug in them there too. [`file-upload/files.ts`](./src/components/file-upload/files.ts) keeps the browser's `File`s outside any component, by id, since Qwik can't keep one in its state, and `fileOf()`, which each package but Astro's exports, reads them. It never forgets one, since a reset or an undo can bring it back. [`file-upload/layer.ts`](./src/components/file-upload/layer.ts) does what it does in the page, and only [`IFileUploadBase`](./src/components/file-upload/headless/IFileUploadBase.uf.tsx) imports it, from its hooks. Until the script runs, the native input is in sight, and that's all Astro has. Then the script hides it and puts the area beside it, so the input is never replaced and keeps the files people chose early. Every listener is on the root, added in `onMounted`, since the area comes and goes with `readonly`, and each change is in the native input before any state, since a form can be sent in the same task. The Buttons and the Progress are the headless ones, inside the base, and [`styled/partClasses.ts`](./src/components/file-upload/styled/partClasses.ts) calls their recipes for its `classes`. So the registry lists `IButton` and `IProgress` under `IFileUpload` in `RECIPES`.

**The Number Input.** It's a text input with a button on each side, in the Input's own field: [`number-input/parse.ts`](./src/components/number-input/parse.ts) reads and writes a number in a language's own separators and digits, and finds the numbers the limits and the step allow, exactly. It's the Open Components reference's own, so fix a reading or a stepping bug there too. [`number-input/state.ts`](./src/components/number-input/state.ts) says what the text means: its number, its error in words, and whether a step can go further. [`number-input/layer.ts`](./src/components/number-input/layer.ts) does what it does in the page, the keys, the presses, the holds and the reset, and only [`INumberInputBase`](./src/components/number-input/headless/INumberInputBase.uf.tsx) imports it, from its hooks. Until the script runs, the field is `<input type="number">` with a `name`, and that's all Astro has. Then it's a text input, a hidden input carries the number, and [`number-input/early.ts`](./src/components/number-input/early.ts) keeps one people typed before that. The two are inputs on a condition, since Unframework refuses a `v-model` on one whose `type` may be `number` (`UF3042`). What the field says lives in closures inside `onMounted`, and the refs only draw it: `Enter` submits right after the last digit, before a framework has drawn it. `commit` waits for the page's answer and then says the number the page holds. That takes two `nextTick`s, since a React page that answers from an effect draws once more. A page can take the field away with a change still open, like an inline editor that closes on `pointerdown`, so `onUnmounted` ends the change first, unless people pressed `Escape`.

**The Stepper.** [`stepper/steps.ts`](./src/components/stepper/steps.ts) works out what it shows and says from its props, with no DOM in it, so the server and Astro draw the same thing. Its recipe picks the layout by the width of the Stepper's own box, never the screen's. The whole list stays in the markup, and a layout with little room hides the names by sight only. The line that opens the list is a native `<details>` beside it, so it needs no script. Keep the list out of it, since a closed one would hide the list from every layout. A step people can't go to is a `<span>`, which Unframework allows no click listener (`UF3030`), so [`IStepperBase`](./src/components/stepper/headless/IStepperBase.uf.tsx) writes a step's content twice. Change both. The recipe is a size container, so the Stepper is 18rem wide in a parent that shrinks to fit. The examples fill theirs with `_width:full`.

**The Tabs.** [`tabs/panels.ts`](./src/components/tabs/panels.ts) does what the Tabs do in the page, with no framework in it: the keys, the presses, the links, the text find in page lands on, and hiding the closed panels. Only [`ITabsBase`](./src/components/tabs/headless/ITabsBase.uf.tsx) imports it. It alone writes `hidden`, after the script runs, so the server's markup hides nothing and each tab's link works on Astro. Its recipe styles every part by `data-slot` from the root, so the other three Tabs recipes are only for markup of people's own. A slot that takes a `tab` has to name it, like `leading: (scope) => …`, even where it doesn't read it: Unframework compiles `leading: () => …` to an element on Solid, and calling it throws.

**The Table.** [`ITableBase`](./src/components/table/headless/ITableBase.uf.tsx) draws the whole `<table>` itself, since Angular wraps each component in a host element, and one around a `<tr>` or a `<td>` would break the table. So what goes in a cell comes through the `cell` slot. [`table/data.ts`](./src/components/table/data.ts) works out what it shows and says from its props, with no DOM in it, and Astro's markup reads it too, so it never imports the live region. [`table/focus.ts`](./src/components/table/focus.ts) does the rest in the page: it moves focus to the table when the control people were on has gone, and measures whether the region scrolls and what the sticky cells cover, and it cancels a press on the header's checkbox while there are no rows to select. The table never sorts its rows. A sort is said once its rows are there, so `settle` keeps the last one people heard. What a watcher reads is a `computed`, since Solid makes a new, untracked computation each time code outside the markup reads a prop the page gave a condition. `ITable` and `ITableBase` keep the same selection code, because a check box in a slot can't bind the other component's list.

**The Toggle Group.** Each radio binds `value` itself, as the Radio Group's do. A copy of it, kept in step by watchers, loses picks on React when the view the group changes is slow to draw. [`toggle-group/radios.ts`](./src/components/toggle-group/radios.ts) turns the page's value back on after a pick it refused, and takes the radios out of their form while it resets, then fires `formReset`, so the first value comes back the same way on every target and the app hears one change.

**The Navigation Menu.** The list and every panel are `popover="auto"` elements, and the browser opens them from `popovertarget`, so every link is in reach on Astro and before a script runs. [`navigation-menu/layer.ts`](./src/components/navigation-menu/layer.ts) does the rest in the page, with no framework in it: it places what's open, keeps `aria-expanded` on the sections' buttons, opens a section in place in the folded list, and closes what focus has left or a followed link was in. Only [`INavigationMenuBase`](./src/components/navigation-menu/headless/INavigationMenuBase.uf.tsx) imports it, and only from its hooks. [`navigation-menu/view.ts`](./src/components/navigation-menu/view.ts) turns `items` into what the markup draws, and goes to every target, Astro included. Two things to keep:

- **The list is a popover only while it's folded.** It's one `<ul>` at every width, and the recipe shows it as a row on a wide screen over the browser's `[popover]` styles. So `isFolded` asks whether the Menu button is showing, and no breakpoint is in the script.
- **The view knows nothing about `current`.** `currentPlace` works that out apart, so a change of page sets attributes only. In one view, Solid builds the list again and focus is lost.

**The Tree View.** [`tree-view/rows.ts`](./src/components/tree-view/rows.ts) works out what a tree shows from its items alone, so it's the same on the server and on Astro: the rows, the tab stop, what's checked, and where focus goes when a row leaves. [`tree-view/layer.ts`](./src/components/tree-view/layer.ts) does what the tree does in the page, with no framework in it: the keys, the presses, which branches need their items, focus and the live region. Only [`ITreeViewBase`](./src/components/tree-view/headless/ITreeViewBase.uf.tsx) imports it, and only from its hooks. Unframework refuses a component's callback in a module (`UF2024`), so each function returns what the component should change. The rows are one flat list, keyed by strings, and each row looks its data up by its key, so a row keeps its element, and focus, whatever changes on it. The click listener runs as the event comes down to the target, so a router on the root sees that a press on a link's chevron goes nowhere.

**The Carousel.** The browser scrolls the list and snaps to a slide, with the CSS in its recipe, so a swipe and the arrow keys work before the script and on Astro. [`carousel/state.ts`](./src/components/carousel/state.ts) works out which slides are in view, where a press goes and what the count says, from numbers and text alone. [`carousel/layer.ts`](./src/components/carousel/layer.ts) does the rest in the page, with no framework in it, and only [`ICarouselBase`](./src/components/carousel/headless/ICarouselBase.uf.tsx) imports it, from its hooks. It tells the component what changed with events on the root. `value` changes once a scroll has ended, and only a move by a button or a key is said out loud. When focus moves into a slide, the browser scrolls to it as well, and that can stop the Carousel's own scroll with the slide cut off, so `finish()` checks where the list is and goes on to the slide once. What a condition in the markup reads is a `computed` boolean, since Solid draws the block again when the object it reads changes, and a button drawn again loses focus. The test page asks for reduced motion, so the cases turn that off through `useCarouselPage()` in [`test/carousel/page.ts`](./test/carousel/page.ts), or nothing they check would slide.

**The Splitter.** The handle is a native `<input type="range">` that nobody sees, and not the APG's `separator`, since NVDA, TalkBack and VoiceOver on iOS can't move one. [`splitter/state.ts`](./src/components/splitter/state.ts) works out where a drag, a key or a press takes it, when a panel folds and what people hear, from numbers and text alone. [`splitter/layer.ts`](./src/components/splitter/layer.ts) does the rest in the page, with no framework in it, and only [`ISplitterBase`](./src/components/splitter/headless/ISplitterBase.uf.tsx) imports it, from its hooks. It asks for each change with an event on the root, and `commit` waits two ticks after the change ends, so an app that caps or refuses a size is heard first. The input takes whole numbers alone, and it's set again after every change, or it would keep a size the app refused. The two sizes are CSS variables on the root, and the recipe lays the panels out from them, folds one, stacks them and keeps the grip inside the edge, so the server's markup is right with no script. The input, the grip and the buttons come with the script, so Astro has two panels and a line. The test page has no recipe, so the cases load it through `useSplitterPage()` in [`test/splitter/page.ts`](./test/splitter/page.ts), and [`splitter-base.css`](./test/splitter/splitter-base/splitter-base.css) lays out the headless one.

**The Toolbar.** [`toolbar/tools.ts`](./src/components/toolbar/tools.ts) does what a Toolbar does in the page, with no framework in it: which elements are tools, the one tab stop, the keys, and focus when a tool goes. Only [`IToolbarBase`](./src/components/toolbar/headless/IToolbarBase.uf.tsx) imports it, and only from its hooks. The keys are the Open Components reference's own, so fix a bug in them there too. Two things are Inkline's own: a bar that's hidden as a whole, or in a panel that's `inert`, goes on following its tools and keeps the last one used for when it shows again, and `disconnectToolbar` takes the keys away by element. The tools know nothing about the bar, so a new control works in it when it's a native button, link, checkbox, radio or select. One that needs the arrow keys goes in `UNSUPPORTED` there. Five things to keep:

- **It listens in the capture phase,** or a Dropdown Menu, a Select and native radios act on a key before the Toolbar does.
- **It writes `tabindex` on elements the frameworks draw,** and keeps each one's own to put back. A control that takes itself out of the tab order writes `tabindex="-1"`, and then it's no tool.
- **It reads the pending changes before it writes,** or a tool that turned itself off is missed, and focus falls to the page.
- **It judges a tool in a hidden bar by what's inside the bar alone.** Tabs and the Accordion open again through `content-visibility` and `visibility`, which no observer sees, so a change it skips meanwhile leaves the bar with no tab stop.
- **A key that's down as it moves focus does nothing until it's pressed again,** or a held `Enter` on Undo goes on to press the next tool.

The `toolbar` role comes with the keys, so the server's markup and Astro's have `role="group"`. The separator's line hangs on its `toolbar-separator` class, since a Dropdown Menu or a Select in the bar has a `data-slot="separator"` of its own.

**The Dialog.** [`modal.ts`](./src/components/dialog/modal.ts) holds everything a modal dialog does in the page, with no framework in it, and [`IDialogBase`](./src/components/dialog/headless/IDialogBase.uf.tsx) is what connects it. The Confirm Dialog also calls its `closeDialog()`. It reads what it needs from the `<dialog>` and asks to close with an event on that element, since Qwik can't hand a component's function to a module.

**The Confirm Dialog.** [`confirm-dialog/confirm.ts`](./src/components/confirm-dialog/confirm.ts) holds every question that waits for an answer and the `confirmDialog()` function each package but Astro's exports, outside any component, so a call from anywhere reaches the Confirm Dialog in the layout. It keeps the callbacks, and the component gets only text and flags. [`confirm-dialog/host.ts`](./src/components/confirm-dialog/host.ts) does what one does in the page: which question shows, what a press answers, and one question closing before the next one opens. It closes the `<dialog>` itself, before the answer, since the code that asked may close a Dialog under it on a yes, and that Dialog can't give focus back while the question is still open. The next one waits until the component says it has drawn itself closed, or React goes from one open question to the next without closing the dialog. [`confirm-dialog/focus.ts`](./src/components/confirm-dialog/focus.ts) looks for a lost focus for a second after an answer, since the row that asked often leaves after it, and it's the Open Components reference's own, so fix a bug in it there too. The error is a list of at most one, with a key for each failure, so a second one is a new alert and is announced too. The Dialog isn't [`IConfirmDialogBase`](./src/components/confirm-dialog/headless/IConfirmDialogBase.uf.tsx)'s root, since a root component's props join its own: a `title` from outside would replace the question's. The Dialog, the Buttons, the Spinner and the Alert are the headless ones, and [`styled/partClasses.ts`](./src/components/confirm-dialog/styled/partClasses.ts) calls their recipes for its `classes`, so the registry lists all four under `IConfirmDialog` in `RECIPES`.

**The Drawer.** [`IDrawerBase`](./src/components/drawer/headless/IDrawerBase.uf.tsx) renders `IDialogBase` with `data-side`, so everything it does in the page is the Dialog's, and a fix to one is a fix to both. It has no script of its own. The edges, the slide and the safe areas are CSS in the Drawer's recipe, and both recipes style the parts through `styleOverlayParts` in the Dialog's `createOverlayRecipes.ts`. The panel slides out after it has closed, so a test that expects it off the screen waits for its `display` to be `none`.

**The Sidebar.** [`sidebar/layer.ts`](./src/components/sidebar/layer.ts) does what a Sidebar does in the page, with no framework in it: whether the screen is small, a press on a group in the rail, a link followed in the Drawer, and where focus goes when a fold or a wider screen hides what had it. Only [`ISidebarBase`](./src/components/sidebar/headless/ISidebarBase.uf.tsx) imports it, and only from its hooks. It never compares widths: it asks whether the "Menu" bar or the fold button shows, so the script and the stylesheet can't disagree. The module notes how people left each group as soon as it loads, since Vue and Svelte set `open` again on the server's markup and would close a group people had opened. [`sidebar/state.ts`](./src/components/sidebar/state.ts) works out the lists, the current link and the open groups from the props, and goes to every target, Astro included. The panel's markup is [`ISidebarPanelBase`](./src/components/sidebar/headless/ISidebarPanelBase.uf.tsx), which the page and the Drawer both draw. It's in `INTERNAL` in [`scripts/barrels.ts`](./scripts/barrels.ts), so no package exports it. The component's own look is in the theme's `styleSidebarNav.ts`, scoped to the `data-color` that only `ISidebar` puts on its root, so markup of people's own that wears the recipes never gets it, on a `<nav>` too. It gives a hovered row its color too, since Styleframe's global `a:hover` wins over the recipe's.

**`Escape` inside a Dialog.** The Dialog listens on `window`, after every other listener. An overlay that can open inside one, like a Popover, a Select or a Combobox, calls `preventDefault()` on the `Escape` that closes it. Otherwise that one press closes the Dialog too.

## When you change a component

1. Edit `src/components/<name>/**/*.uf.tsx`. If you changed a `*.styleframe.ts` file, run `node scripts/recipes.ts`.
2. Run `pnpm build`, `pnpm test:recipes`, `pnpm test:targets` and `pnpm visual`.
3. Build the framework packages with `pnpm run build` from the repository's root, then run `pnpm api:check`, which compares each one's API with its `test/api.json`. After an intended API change, run `pnpm api:update` and read the diff.
4. Add a changeset for **each affected framework package**. The change ships through them, not through this private package.

## When you add a component

1. Create `src/components/<name>/` with its `types.ts` if it has props, `headless/`, `styled/` and `examples/`, and a `<Name>Anatomy` example for each styled component, as "Examples and the preview" says. The barrel split ships a component only from a `styled/` or `headless/` directory.
2. Add a case under `test/<name>/` for each component, with a harness parent where a slot or a model needs one. A harness parent never takes a component's file name.
3. Add the component to each framework package's `test/api.json` with `pnpm api:update`, after a build, and add a changeset for the seven packages.

## Accessibility baseline

Every component clears this:

- **Reach for a native semantic element first** (`<button>`, `<input>`, `<a href>`, `<nav>`, `<dialog>`, `<label>`). Native gives you role, keyboard operability, and focus for free. Use `<div role="…">` only when no native element fits.
- When a native element doesn't fit, **follow the WAI-ARIA Authoring Practices (APG) pattern** for that widget — its required roles, states, properties, and keyboard map.
- **Reflect state in ARIA**: `disabled`/`aria-disabled`, `aria-busy` (loading), `aria-invalid` (invalid), plus widget states where they apply (`aria-expanded`, `aria-selected`, `aria-checked`, `aria-pressed`, `aria-current`).
- **Hide decorative nodes** from the a11y tree: `aria-hidden="true"` on spinners and icons that merely duplicate adjacent text.
- **Accessible name**: every interactive control has one — a visible `<label for>`/`id`, `aria-label`, or `aria-labelledby`. Icon-only controls require `aria-label`.
- **Keyboard + focus**: all interactions operable by keyboard per the APG key bindings (Enter/Space to activate, arrows for composite widgets, Escape to dismiss). Preserve a visible focus indicator; never strip the outline without a replacement. Logical tab order; manage focus for overlays/menus.
- **Motion**: gate animations behind `prefers-reduced-motion` in the styleframe layer.

## Pitfalls

- **Don't edit `dist/`, `dist-registry/`, `src/recipes.ts` or `.styleframe/`.** They're generated. `pnpm build` writes `.styleframe/` first, because `tsconfig.json` types `virtual:styleframe` only through it, so the sources type-check only after a build.
- **A target difference is a failing test, not a flake.** Unframework compares every target with the reference, Vue. Fix the source, or record the difference in Unframework.
- **Style through the Styleframe recipes and tokens**, with no hardcoded values, so every target and theme gets the same design.
- **`virtual:styleframe` needs Styleframe's plugin in the consumer's Vite config.** The framework packages and `unframework.config.ts` set it up.

## See also

- [docs/authoring-components.md](../../docs/authoring-components.md): the contributor walkthrough.
- [docs/architecture.md](../../docs/architecture.md): how a component becomes seven packages.
- The seven `ui/<framework>/AGENTS.md` files: what each package ships.
