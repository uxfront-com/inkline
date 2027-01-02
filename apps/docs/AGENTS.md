# website

The documentation and marketing site for Inkline. Private (`"private": true` in [`package.json`](./package.json)), so it's never published to npm. It deploys to Vercel and to Cloudflare Workers as a fully prerendered static site with zero serverless functions: see [ADR-007](../../docs/adrs/007-website-ships-as-a-static-site.md), [`vercel.json`](./vercel.json) and [`wrangler.json`](./wrangler.json).

The site is a copy of the [Open Components](https://github.com/uxfront-com/open-components) site shell, on the same published packages: [`@uxfront/layer-ui`](https://www.npmjs.com/package/@uxfront/layer-ui) for the homepage kit, [`@uxfront/layer-docs`](https://www.npmjs.com/package/@uxfront/layer-docs) for the docs theme (Docus plus a framework switcher), [`@uxfront/ui`](https://www.npmjs.com/package/@uxfront/ui) for the homepage components and [`@uxfront/scene`](https://www.npmjs.com/package/@uxfront/scene) for its WebGL scene. This app supplies Inkline's brand, its homepage and its markdown.

## Layout

```
apps/docs/
├── nuxt.config.ts            # extends layer-ui + layer-docs, framework URLs, site URL, redirects,
│                             # Vercel edge rules, the Cloudflare preset under WORKERS_CI
├── wrangler.json             # the inkline Worker: dist/ as static assets
├── site-checks.config.mjs    # the SEO check's rules, for `check:seo`
├── lighthouserc.mjs          # Lighthouse CI: the pages and thresholds, for `lighthouse`
├── app/
│   ├── app.vue               # mounts Docus under /docs, the homepage everywhere else; site title template
│   ├── app.config.ts         # GitHub links, docsTheme (frameworks, wordmark, byline,
│   │                         # headerLinks), ui colours
│   ├── app.css               # Inkline's purple scale and --ui-primary, Tailwind @source lines
│   ├── error.vue             # UxErrorPage
│   ├── pages/index.vue       # the homepage: UxSite, SiteHeader, UxHero, UxChapter, UxFinale
│   ├── pages/[framework].vue # the framework landing pages, /react to /astro
│   ├── components/
│   │   ├── app/              # AppHeaderCTA, AppHeaderBody: the layer's header with the
│   │   │                     # version select; VersionSelect (<AppVersionSelect>)
│   │   ├── docs/             # DocsAsideLeftBody: the sidebar, with the components by category
│   │   ├── UContentSurround.vue  # the links to the previous and next pages, in the sidebar's order
│   │   ├── content/          # InklineExample: ::inkline-example, a live example from the preview;
│   │   │                     # ComponentPieces: ::component-pieces, an overview's diagram;
│   │   │                     # AddComponent: ::add-component, the two commands that copy a component;
│   │   │                     # components-hub/: the components Overview's grid and cards, with the
│   │   │                     # drawings from ui/shared/drawings/
│   │   └── site/             # SiteHeader: the homepage's and landing pages' header
│   ├── data/categories.ts    # CATEGORIES: the seven component categories, in the sidebar's order
│   ├── data/frameworks.ts    # LANDING_FRAMEWORKS: one entry per landing page
│   ├── data/mark.ts          # INKLINE_MARK: the logo the homepage hero draws in particles
│   ├── data/moved-pages.ts   # MOVED_PAGES: old docs paths that redirect to their new page
│   ├── data/old-site.ts      # OLD_PAGES: the previous inkline.io site's URLs, and where each goes
│   ├── data/site.ts          # DOCS_URL, SITE_URL, GITHUB_URL, SITE_DESCRIPTION, SHARE_IMAGE
│   ├── data/versions.ts      # VERSIONS: v5 (this site), v4, v3, v2
│   ├── lib/add-component.ts  # addCommands(): the two commands, for the tabs and the raw copies
│   ├── lib/inkline-embed.ts  # the previews' address, and the embed's URL, target and messages
│   └── lib/navigation.ts     # sortNavigation(): the components' Overview, then the components by
│                             # category and by name, and
│                             # findSurround(): the pages before and after one
├── public/share.png          # the homepage's and landing pages' share image, 1200 × 630
├── public/pro/               # the Pro components' pictures, each at a desktop's and a phone's size
├── public/r/                 # generated: the registry items `pnpm run registry` copies, ignored by Git
├── scripts/fetch-history.mjs # before `nuxt generate`: unshallows the clone for the sitemap's dates
├── scripts/check-redirects.mjs # asks a host for each old inkline.io URL, and prints each failure
├── server/
│   ├── routes/sitemap.xml.ts # the homepage, the landing pages, then getDocsSitemapEntries(),
│   │                         # each dated by Git
│   ├── middleware/raw-markdown.ts  # /raw/<path>.md from each page's source, and
│   │                               # /raw/docs/<framework>/… with that framework's examples
│   └── lib/                  # headers, docs, raw (rawPage()), git (lastModified())
├── test/                     # brand palette, embed helpers, embedded example ids, versions,
│                             # frameworks, git, mark, raw copies, the Button's contract and
│                             # its page's snippets, the add commands and the copied imports
│                             # (new-flow), the Installation page's setup (installation), the
│                             # old site's redirects (old-site), next.inkline.io's noindex (headers);
│                             # Inkline Pro's commands and claims (inkline-pro); the sidebar's
│                             # order and each component's category (navigation); each component's card
│                             # and drawing (components-hub);
│                             # site.build.test.ts after generate
└── content/
    ├── _compiler/            # parked, unrouted: compiler pages awaiting /compiler
    └── docs/
        ├── 01.getting-started/  # .navigation.yml, 00.index, 01.installation,
        │                        # 02.first-component, 03.theming, 04.framework-support,
        │                        # 05.component-pieces, 06.updating
        ├── 03.components/       # .navigation.yml, index, the components' Overview, then a numbered folder for each shipped
        │                        # component, like 01.button/, with its overview and its
        │                        # styled, headless and recipe pages
        ├── 04.recipes/          # .navigation.yml, 00.index, then one page per
        │                        # @inkline/theme recipe whose component hasn't shipped,
        │                        # 10.chip to 45.grid
        └── 05.pro/              # .navigation.yml, 00.index, 01.installation, 02.license:
                                 # Inkline Pro, whose component pages are in 03.components/
```

## Shared and local

- **From the packages (don't copy or edit here):** Docus's header, sidebar, search, table of contents, color mode, llms.txt, robots.txt and OG images; the layer's `FrameworkSwitcher`, Framework select, header wordmark and header links (`AppHeaderLinks`, from `docsTheme.headerLinks`), its framework URLs, `docsPath()` and the sitemap's docs entries (`getDocsSitemapEntries()`); the homepage components and the scene. If a build needs a package change, flag it upstream rather than forking the package into this app.
- **Copied from Open Components:** `app/app.vue`, `app/error.vue`, `server/`, the embed (`app/lib/inkline-embed.ts` and `app/components/content/InklineExample.vue`, with seven targets), `findSurround()` in `app/lib/navigation.ts`, the cards of the components' Overview (`app/components/content/components-hub/`), and the generic parts of `nuxt.config.ts` and `app/app.config.ts`. Keep them close to the source, so a fix there carries over. Framework URLs moved two of them away from that copy: the `/docs` redirect, now in `app/data/old-site.ts`, and `server/routes/sitemap.xml.ts`, which lists the layer's entries in place of its own query. The redirects in `nuxt.config.ts` of the moved pages, from `app/data/moved-pages.ts`, and of the old site, from `app/data/old-site.ts`, are local too. So are the raw copies, in `server/middleware/raw-markdown.ts` and `server/lib/raw.ts`: Inkline's point each link to a docs page at its raw copy, and serve each framework's copy with that framework's examples only. The embed's `InklineExample.vue` moved away from it as well: its `height-narrow` and the note under a frame that shows another framework are Inkline's own.
- **Local to this app:** the brand (`app/app.config.ts`, `app/app.css`), the header overrides in `app/components/app/`, which compose the layer's `AppHeaderLinks` and `AppHeaderFramework` around the Version select, the navigation overrides, `app/components/docs/DocsAsideLeftBody.vue` and `app/components/UContentSurround.vue`, the homepage and the framework landing pages, the Vercel rules, the Cloudflare config and all markdown under `content/`.

## Docs content

Every page here follows the UXFront [docs structure](https://github.com/uxfront-com/.github/blob/main/DOCS.md), the same as the Open Components, Unframework and Styleframe sites. It gives each page type its outline, so it says how a page opens, which sections it has and what they're called. This section adds only what's Inkline's own: a rule every page follows, which type each page is, how the site builds the pages, and the two page types only Inkline has, the component page and the recipe page.

Four rules hold on every page under `content/docs/`, whatever its type:

- **Never start a sentence with inline code.** Name what it is first: "The `size` prop sets…" and "The headless Button, `IButtonBase`, is…", and not "`size` sets…". A table cell that holds only a name, and a heading that names a composable, aren't sentences. A table cell that's a sentence follows the rule too, and a cell that lists names or values, like "`sm`, `md`, the default, and `lg`", doesn't.
- **A page that adds a component copies it.** The reader runs `inkline add`, the files land in `src/inkline/`, and their own Styleframe build writes the CSS, with their tokens. So every snippet imports the copied file, as `import IButton from "./inkline/components/button/styled/IButton"`. The prebuilt look, `/styled` with `/css`, is for a project that can't run Styleframe's build, or wants the look as it comes. [Installation](./content/docs/01.getting-started/01.installation.md) is the page that teaches it, and no page outside Getting started imports it. Don't tell a reader to use both on one page of their app, since the two stylesheets share class names and would style each other's components.
- **A change to one component goes in its copied recipe file, never in `styleframe.config.ts`.** The config is for tokens. A rule for a component's class there comes before the recipe's own classes in the stylesheet, and loses to them. In the recipe file, like `IButton.styleframe.ts`, it comes after them and wins. [Theming](./content/docs/01.getting-started/03.theming.md) has the steps, and the other pages link to it.
- **Installation has the one Styleframe setup, and it's the setup `pnpm run test:registry` builds.** The config, the plugin, the types entry and the stylesheet import come from `tooling/registry-check/src/apps.ts`, and `installation.test.ts` fails when a framework's copy differs, so change the two together. The install commands are the ones in Styleframe's [manual guide](https://styleframe.dev/docs/getting-started/installation/manual/vite). The page doesn't use `styleframe init`, which breaks the build of a fresh Vite app today.

### Page types

Each page's type comes from the first row whose path matches it. The structure check reads this table, and the docs structure gives each type's outline:

| Path                                                                | Page type         | Note                                                                                 |
| ------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------ |
| `apps/docs/content/_compiler/**`                                    | skip              | The parked compiler pages, which aren't routed                                       |
| `apps/docs/content/docs/01.getting-started/00.index.md`             | Introduction      |                                                                                      |
| `apps/docs/content/docs/01.getting-started/01.installation.md`      | Installation      | The agent's prompt first, then the same steps in `::steps{level="3"}`                |
| `apps/docs/content/docs/01.getting-started/04.framework-support.md` | Reference         |                                                                                      |
| `apps/docs/content/docs/01.getting-started/05.component-pieces.md`  | Concept           | What holds for every component's three pieces                                        |
| `apps/docs/content/docs/01.getting-started/*.md`                    | Guide             | Your first component, Theming and Updating                                           |
| `apps/docs/content/docs/03.components/index.md`                     | Index             | [The components' Overview](#the-components-overview), with a card for each component |
| `apps/docs/content/docs/03.components/*/index.md`                   | Index             | A component's overview, under [Component pages](#component-pages)                    |
| `apps/docs/content/docs/03.components/**`                           | product:Component | [Component pages](#component-pages), with the Button as the model                    |
| `apps/docs/content/docs/04.recipes/00.index.md`                     | Index             |                                                                                      |
| `apps/docs/content/docs/04.recipes/**`                              | product:Recipe    | [Recipe pages](#recipe-pages)                                                        |
| `apps/docs/content/docs/05.pro/00.index.md`                         | Index             | Holds the link to subscribe, as the note on [Pro pages](#inkline-pros-pages) says    |
| `apps/docs/content/docs/05.pro/01.installation.md`                  | Installation      |                                                                                      |
| `apps/docs/content/docs/05.pro/02.license.md`                       | Concept           | The license in plain words. The file decides                                         |
| `README.md`                                                         | README            |                                                                                      |
| `ui/theme/README.md`                                                | README            |                                                                                      |
| `pro/endpoint/README.md`                                            | README            |                                                                                      |

The structure check also reads this table, for the names only Inkline's headings capitalize:

| Proper noun | What it names                               |
| ----------- | ------------------------------------------- |
| AI Chat     | A group of recipes, in the Recipes overview |
| Pro         | Inkline Pro, the paid components            |

Installation's prompt and its steps say the same thing, so change them together. The prompt wraps at 78 columns and keeps each code span on one line, like the prompt on Styleframe's installation page.

Before you change the prompt, run it with a coding agent in a fresh project of each setup the page covers. Those are Vite, Nuxt, Astro, Angular's CLI and the two build tools that take the prebuilt look, webpack and Next.js. Run it once more with no color in the prompt, and check that the agent asks for one before it changes a file.

Then check the button in a browser, at rest and on hover. An agent reports success once the build passes, and the build also passes with an unstyled button.

The prompt and the steps describe a setup that works, and nothing else. When a step fails on a bug in a package, in Styleframe or in a build tool, raise the bug where it lives. Its workaround stays off the page, since a list of what can go wrong tells a reader to expect it.

### How the site builds the pages

Docus renders `content/docs/` under `/docs`, once for each framework: framework URLs are on (`frameworkUrls` in `nuxt.config.ts`, and "Framework URLs" in the [`@uxfront/layer-docs` README](https://www.npmjs.com/package/@uxfront/layer-docs)). The numeric prefixes order the sidebar, except for the components, and are stripped from the URL: `01.getting-started/01.installation.md` is served at `/docs/react/getting-started/installation`, `/docs/vue/getting-started/installation` and so on, and `00.index.md` at `/docs/<framework>/getting-started`. The unprefixed `/docs/getting-started/installation` isn't built, and `/docs` redirects to the first framework's introduction.

Each section folder has a `.navigation.yml` with its sidebar title and icon. There is no section registry: a section shows once its folder holds a page.

The sidebar and the header's menu list the components' Overview first, then the components under seven categories, in the order of `app/data/categories.ts`, and by name in each. A category is a heading, with no folder and no URL. `sortNavigation()` in `app/lib/navigation.ts` groups them by the `category` in each Overview, and the links to the previous and next pages follow the same order. The categories are Open Components', and so is each component's, so change one there first. Only the Data Table, which Open Components doesn't have, gets its category here.

Give links between pages a path without a framework, like `/docs/getting-started/theming`: the layer puts them under the page's framework, and so does `DOCS_URL` in `docsTheme.headerLinks`. Links outside the docs shell, like the homepage's, take their URL from `docsPath("/getting-started")`, which gives the first framework there. Keep content folders from sharing a name with a framework, and keep every other top-level page off a framework's name, since `/<framework>` is its landing page.

Each page's markdown is served at `/raw/docs/<page>.md`, which `llms.txt` lists and which holds every framework's examples, and at `/raw/docs/<framework>/<page>.md`, which Docus's "Copy page" fetches. That one keeps only its framework's slot of each `::framework-switcher`, without the switcher's lines. Where a switcher has no slot for it, it keeps the first framework the switcher covers, under the line the HTML page shows, like "Not available for Svelte, showing React." In both, a link to a docs page points at that page's raw copy, with its anchor, and each `::add-component` is written out as its two commands, with `<framework>` in shadcn's URL in the first kind. `server/middleware/raw-markdown.ts` serves both, ahead of the layer's handler, which serves the whole page at the framework path. The `llms` block in `nuxt.config.ts` adds a note on asking for one framework's copy, and a Contracts section that lists each component's contract, like the Button's in `public/raw/docs/components/button.yaml`. Nuxt Content builds the first kind only when `/llms.txt` prerenders before `/`, since it hands them to the prerenderer in the response for `/`. That's why `/llms.txt` comes first in `nitro.prerender.routes`: keep it there when you add a route, or the build drops them without an error.

### The components' Overview

[`03.components/index.md`](./content/docs/03.components/index.md) shows every component that has a docs page, at `/docs/<framework>/components`. It has a section for each category in `app/data/categories.ts`, in that order, and a card for each component in it, by name. It's the same page as Open Components' [Components](https://opencomponents.dev/docs/components), with Inkline's links.

A new component needs two things here, and `test/components-hub.test.ts` fails without either one:

- **A card,** a `:::components-hub-card` under its category. It holds the component's name, linked to its overview, a sentence on what it's for, and a list with a link to each of its other pages. They're all in the markdown, and none is a prop, so the page's raw copy gives agents every link.
- **A drawing,** `ui/shared/drawings/<name>.svg`, named as the component's folder without its number. It ships in `@inkline/shared`, so Open Components can show it too. [`ui/shared/AGENTS.md`](../../ui/shared/AGENTS.md#the-component-drawings) says how to draw one.

The card finds its drawing from the last part of its overview's link, and writes it into the page, so it takes the site's colors. A card whose drawing is missing fails the build.

### Component pages

A component page is a page type only Inkline has, and the [Button](./content/docs/03.components/01.button/index.md) is its model. Read the Button's four pages before you write a component's.

A component is two things, its behavior and its look, and Inkline ships each one apart from the other. The headless `I<Name>Base` is the behavior, the `@inkline/theme` recipe is the look, and the styled `I<Name>` is the headless component with the recipe's classes. Every page says so where its reader meets it, so nobody takes the three for three unrelated things. A component gets a folder in `03.components/`, with an overview and one page for each piece:

| File            | Served at                     | Sidebar  | Its reader wants                                         |
| --------------- | ----------------------------- | -------- | -------------------------------------------------------- |
| `index.md`      | `/components/<name>`          | Overview | To see how the three fit together, and to pick one       |
| `1.styled.md`   | `/components/<name>/styled`   | Styled   | To copy the component into their project and use it      |
| `2.headless.md` | `/components/<name>/headless` | Headless | The behavior, under CSS of their own                     |
| `3.recipe.md`   | `/components/<name>/recipe`   | Recipe   | The look, on markup of their own or on the headless part |

The folder's `.navigation.yml` holds the component's name, and each page's `navigation.title` is its Sidebar name. The overview's `navigation.category` is the component's category, one of those in `app/data/categories.ts` and the one Open Components gives it. Without it, the component shows above the categories and `test/navigation.test.ts` fails. The folder's number is the next one free, and it doesn't set the component's place in the sidebar. The titles are the component's name, "Styled <Name>", "Headless <Name>" and "<Name> recipe".

Each page answers its reader's question and links to the others for theirs. A fact two pages share lives on the styled page, and the others give it one sentence and a link. No component page has an "Install" section: [Installation](./content/docs/01.getting-started/01.installation.md) covers the framework package once, and the styled page's Usage links to it. The recipe page keeps its "Install the recipe" step, for a reader who takes the recipe alone.

The overview is an Index page. These are its sections, in order:

| Section                      | What it holds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The opening, with no heading | What the control lets people do, what the component does about it, and the three pieces in one sentence each. Then one live example                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `## At a glance`             | An Aspect table: the styled, headless and recipe names with their packages and pages, the element, the keyboard, each axis with its default, the states, the standard and, where the component has one, its contract                                                                                                                                                                                                                                                                                                                                                                                   |
| `## How it fits together`    | That the behavior is a headless component and the look a Styleframe recipe, in a sentence or two. Then the `::component-pieces` diagram, with one or two sentences in each slot on what the piece holds and what it leaves out. Then a paragraph on what the styled component adds, and a link to [Component pieces](./content/docs/01.getting-started/05.component-pieces.md), which says what follows from it. No table of the pieces, since the cards say it, and no source listing: the reader uses the component, and doesn't read its `.uf.tsx` file. It has the same heading on every component |
| `## Which one to use`        | A table from what the reader wants to the piece, what they bring and its page, then one sentence that points to Component pieces for the cases that look like they need more than the styled component and don't                                                                                                                                                                                                                                                                                                                                                                                       |

It has no `::framework-switcher`, so it covers every framework, and it has no "Next steps", since the whole page points into the section. What's true of every component's three pieces, like the cases the styled component already covers, lives once on Component pieces, and the overview links to it. Under "How it fits together", its prose calls the pieces "the headless Button", "the recipe" and "the styled Button". Their code names stay in the tables and small in the diagram, since the reader has to see how the pieces add up before a name to import is any use to them.

These are the styled page's sections, in order. Usage comes before At a glance, so a working component and its code are on the first screen:

| Section                      | What it holds                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The opening, with no heading | Two or three sentences: that `I<Name>` is the one you copy into your project, the headless component with the recipe's classes, with a link to each, and the link to its Open Components standard                                                                                                                                                                      |
| `## Usage`                   | A link to Installation and the `::add-component` that copies the component, then the smallest example that works, live: an `::inkline-example` whose `::framework-switcher` holds each framework's code, with the import of the copied file. Then a `###` for each first thing a reader does next, like the Button's `### Run code on a click` and `### Submit a form` |
| `## At a glance`             | An Aspect table of what the API reference doesn't hold: the component, the element, the keyboard, the states, the headless part it renders, the recipe its classes come from and the standard                                                                                                                                                                          |
| `## Examples`                | The playground, then a `###` for each axis and feature, with its live example and its code under it, and a table where its values need one                                                                                                                                                                                                                             |
| `## Accessibility`           | `### Keyboard`, a Key table. `### What's built in`, a table of what the component does and the standard's rule it meets, from the headless part and then from the recipe. `### What's left to you`, the rules that change what the reader writes. `### Before the page's code runs`, when the server's render differs                                                  |
| `## Customization`           | A table from the smallest change to the largest, in Theming's order: the tokens, a rule in the copied recipe file, a default in the copied component, the reader's CSS, the headless page and the recipe page. Then `### Style it from your CSS`. The Button's also shows the first two, as below                                                                      |
| `## API reference`           | `### Props`, `### Slots`, `### Events`, `### Other attributes` and `### Data attributes`, with the markup the component renders                                                                                                                                                                                                                                        |
| `## Next steps`              | The overview, the two other pages, Theming and the standard                                                                                                                                                                                                                                                                                                            |

Give each example without `controls` its code: a `::framework-switcher` with all seven slots in the example's default slot, as "Multi-framework examples" shows. A snippet holds what the reader writes, without the import Usage already shows, and only props the example's source uses. Where an example repeats one pattern, like a row of buttons for each variant, show one row and say so. With the code there, a sentence that maps the example to its props, like "From left to right", says nothing new, so leave it out.

Each fact has one home on the page, where the reader meets it, and the other sections name it or link to it. The rule a reader follows goes under "What's left to you", and what the component does about it goes in the "What's built in" table, so neither repeats the other.

The Button's Customization shows its first two rows in full. After its table come `### Change its tokens`, with a table of the main tokens the Button's classes read, and `### Add a rule to its recipe file`, and then `### Style it from your CSS`. The other components' styled pages don't have those two sections yet, so their tables link to Theming.

A token goes in that table only when the Button's classes read it through `var()` in the built `ui/react/dist/index.css`. The recipe's source doesn't settle it: the Button's font weight and border width are `@font-weight.medium` and `@border-width.thin` there, and its `_fw:me` and `_bw:thi` classes hold the fixed values `500` and `thin`. So `fontWeight.medium` doesn't change the Button, and `borderWidth.thin` reaches only the border a `link` Button gets in forced colors mode. The reader's own build writes the same classes, so this holds for a copied Button too.

The headless page has the same arc, for `I<Name>Base`:

| Section                      | What it holds                                                                                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The opening, with no heading | The design it's for, that `I<Name>Base` is what the styled component renders underneath, what it keeps and drops, and where the reader goes when the tokens or the recipe fit better            |
| `## Usage`                   | The import from `@inkline/<framework>` with a class, in a `::framework-switcher`                                                                                                                |
| `## At a glance`             | An Aspect table: the component, the styled component it's part of, the element, its classes (none), the props, the slots, the events, the states and what's left to the reader                  |
| `## Anatomy`                 | The markup it renders, and a Part table with each part's selector                                                                                                                               |
| `## Style its states`        | A State table with each state's selector and the prop that sets it, a stylesheet that covers every state and the rules that go wrong. It ends on the recipe's classes, which go on the same way |
| `## Accessibility`           | `### What's built in`, the behavior it keeps. `### What's left to you`, what the styles did. `### Before the page's code runs`                                                                  |
| `## API reference`           | A table of its differences from the styled component, then `### Slots` and `### Events`                                                                                                         |
| `## Next steps`              | The styled page, the recipe page and the standard                                                                                                                                               |

Write the stylesheet under `## Style its states` with descendant selectors, and never `>`, `:has(> …)` included. In Angular, each part component renders inside a `display: contents` host element of its own, so a child selector between two parts matches nothing there. Write `.my-switch [data-slot="control"]`, not `.my-switch > [data-slot="control"]`.

A descendant selector also matches what's inside a part, like the spinner's `circle`, so scope each one to the parts it styles. The Button's parts render inside one element, and its stylesheet uses descendant selectors too, so every headless page shows the same pattern.

The recipe page follows the [recipe page](#recipe-pages)'s outline. Its "How it looks" links to the styled page's examples, since that page shows each look live. After it comes `` ## Use it with `I<Name>Base` ``: the recipe's classes on `I<Name>Base` in a `::framework-switcher`, which is the styled component built by hand, and what the styled component adds on top, like the Button's spinner.

The diagram is `app/components/content/ComponentPieces.vue`. It draws three cards that read as an equation: Headless plus Recipe equals Styled. Each card opens with what its piece brings, then its title and its slot's sentences, and it ends on the name the reader imports, kept small. Each card links to its piece's page, at `headless`, `recipe` and `styled` beside the overview. It takes the three names as props, and a `#headless`, `#recipe` and `#styled` slot:

```md
::component-pieces{headless="IButtonBase" recipe="useButtonRecipe()" styled="IButton"}
#headless
A native button with its states, its ARIA and its loading message. It has no classes.

#recipe
The classes of every color, variant and size, with each state styled. It has no markup.

#styled
The headless Button with the recipe's classes. It's the one you copy into your project.
::
```

The commands that copy a component come from one tag, `::add-component`, with the component's name in the registry, or several with a space between them, like `field input`. It shows Inkline's command in the first tab and shadcn's in the second:

```md
::add-component{name="button"}
::
```

Both commands come from `app/lib/add-component.ts`, which the raw copies read too, so write neither by hand. Inside `::steps`, open it with two colons, like any other component there. `new-flow.test.ts` fails on a styled component that no page of its own adds, on a name the registry doesn't have and on an import of a copied file that doesn't exist.

A few rules hold on the styled, headless and recipe pages:

- **Give every `::framework-switcher` all seven slots.** A page that misses a framework's slot is `noindex` under that framework ("Coverage and search engines" in the `@uxfront/layer-docs` README). When a framework can't do what the others show, its slot says so in a sentence. Angular can fill every slot, since its package exports a directive for each one, like `ufIButtonLeading`, so its snippets show that.
- **Bind an `id` in Angular, as `[id]="'email'"`.** A plain `id` on a `<uf-i-…>` tag also stays on the host element, and a `<label for>` then names the host in place of the control.
- **Put what's true of one framework inside its slot.** Each built page shows one framework, so a sentence about Angular's selector outside the switcher reaches six frameworks' readers for nothing.
- **Open each section with its fact.** A component page has no "let's" opener, like "Next, let's look at…", and its opening doesn't end on a pointer to the overview. A formula sentence on every component reads as generated, and a reader who lands on one section gets nothing from it. This rule wins over the recipe outline's "How it opens" column for a component's `3.recipe.md`. That column stays as it is for the pages in `04.recipes/`.
- **Keep the three Accessibility headings.** "What's built in" and "What's left to you" split every rule by who meets it, the component or the reader. The headless and recipe pages link to them on the styled page.

A recipe whose component hasn't shipped keeps its own page in `04.recipes/`. When the component ships, move its recipe page to the component's folder as `3.recipe.md` in the same PR. Add its old path, in alphabetical order, to `MOVED_PAGES` in `app/data/moved-pages.ts`, which redirects it under every framework. Repoint the links to it, and point its line in the Recipes overview (`04.recipes/00.index.md`) at the new page.

The overview lists one recipe to a line, under its group's heading, so two pull requests rarely edit the same lines. The Button's pages show the result.

### Recipe pages

A recipe page is the other page type only Inkline has. It shows readers how to style their own markup with one `@inkline/theme` recipe. Every recipe page follows the same arc, so a reader finds the same thing in the same place on each one.

Once the component ships, the page moves to the component's folder as its Recipe page ([Component pages](#component-pages)). [Chip](./content/docs/04.recipes/10.chip.md) is the example to copy. These are its sections, in order:

| Section                      | What it holds                                                                                                                                                                                  | How it opens                                                                                                                                                                              |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The opening, with no heading | What the control lets people do, how it goes wrong, then what the recipe is: its composables, its package, the CSS it writes when your styles build and whether a component ships it yet       | With what people do ("A chip shows people a status…"), then "Think of…" and three concrete failures. It ends on "This page walks you through it. We'll look at:" and one line per section |
| `## At a glance`             | An Aspect table: the package, the parts, colors, variants, sizes, states, the ARIA pattern and the behavior the recipe leaves to the reader                                                    | The table, so a reader who needs one fact finds it in seconds                                                                                                                             |
| `## Usage`                   | The `::steps{level="4"}` block, with three steps: `#### Install the recipe`, `#### Register the recipes` and `#### Apply their classes` ("Register it" and "Apply its classes" for one recipe) | "Let's start with the package."                                                                                                                                                           |
| `## How it looks`            | `### Colors`, `### Variants`, `### Sizes` and `### States`, each with its reference table, and "we recommend" for the value the project picks                                                  | "Now let's look at how a chip looks."                                                                                                                                                     |
| The recipe's own topics      | One `##` for each, like Chip's `## Position`                                                                                                                                                   | A first sentence that says what the topic lets people do                                                                                                                                  |
| `## Anatomy`                 | For a recipe of several parts: a Part, Recipe and Role table, the markup that nests them and the helper classes the setup registers                                                            | What the parts are and how they nest                                                                                                                                                      |
| `## Accessibility`           | Rules with bold lead-ins. Each gives the rule, what goes wrong and for whom, and what to do, with the standard it comes from linked                                                            | "Next, let's look at…"                                                                                                                                                                    |
| `## Customization`           | `### Change its defaults` and `### Keep only what you use`, plus a section for each change the recipe supports, like the Button recipe's section on the icon size                              | "Finally, let's look at…"                                                                                                                                                                 |
| `## API reference`           | One `###` for each composable, named like `` `useSelectRecipe(s, options?)` ``: what it is and what it registers, the parameters table on the first and a variants table with each default     | What the recipes register and return                                                                                                                                                      |
| `## FAQ`                     | The `::accordion`, one question per item                                                                                                                                                       | Every answer starts with the answer: "Yes, once you define the tokens it reads."                                                                                                          |

Name each registration after its recipe with `Classes` at the end, like `export const buttonClasses = useButtonRecipe(s)`, and never `button`. Styleframe exports a recipe named `button` as `buttonRecipe` too. The copied Button's file already exports that name, and an app with both fails to build. `new-flow.test.ts` checks each name.

A component can ship before it has a page in `03.components/`. Until then, its recipe page has an `## Add the component` between At a glance and Usage, with `::add-component` and the copied import in a `::framework-switcher`.

A short recipe with one part and no extra topics can leave out At a glance, Anatomy and the FAQ. It shows its markup under "Apply its classes".

When the component ships, the page becomes the component's Recipe page, as the [Button recipe](./content/docs/03.components/01.button/3.recipe.md) has. It keeps Usage, Anatomy, Customization and the API reference, and gains the section that puts its classes on the headless component. "How it looks" turns into links to the styled page's examples, Accessibility takes the two headings every component page has, and the FAQ's answers go to the section each one is about, so the facts the pages share appear once.

Keep the frontmatter `description` to 134 characters or fewer. The layer adds a sentence like "Part of the Angular docs." to each framework's copy, and `check:seo` fails a description past 160 characters.

### Inkline Pro's pages

What Pro is, how it installs and its license are in `05.pro/`. A Pro component's pages sit in `03.components/` with the free ones, and `badge: Pro` in the folder's `.navigation.yml` marks it in the sidebar and in the header's menu, which phones get. [`inkline-pro.test.ts`](./test/inkline-pro.test.ts) holds all of them to what `pnpm run test:registry` runs, to the endpoint's code and to [`pro/LICENSE`](../../pro/LICENSE).

- **The license text decides.** The License page says it in plain words, and promises nothing the file doesn't. State no price.
- **The link to subscribe** is Polar's checkout, which also starts the trial. It lives under "Get a license" in `00.index.md`, once, and nowhere else. Every other page links there, and the test holds it.
- **What a key gets, in the trial, while the subscription runs and after it ends,** is the endpoint's to decide ([ADR-016](../../docs/adrs/016-a-key-follows-its-subscription.md)). Change the pages with it.
- **A Pro component has no recipe page and no `::component-pieces`.** Its recipe is only in the copied file, so the overview says so in prose.
- **Its add commands are written by hand,** in a `::code-group`, since `::add-component` writes shadcn's with an address on this site. The test holds them.
- **It has no live example.** The preview holds the free components, so its pages show pictures from `public/pro/`, each at a desktop's size and at a phone's, at two pixels to one. Take them again when the look changes: build `pnpm --filter @inkline-pro/components exec unframework preview build --target react`, then shoot each example at 768px and at 390px wide.

## Multi-framework examples

The URL decides the framework: `/docs/vue/components/button` shows the Vue slot of every `::framework-switcher` on the page, before any script runs. The layer names the framework in each copy's title and meta description, so the title reads "Button for Vue - Inkline" and no two copies share a description. A page can set its own text for one framework under `seo.frameworks` in its frontmatter ("Titles and descriptions" in the layer's README).

The Framework select above the sidebar (in the header's menu below 768px) goes to the same page under the framework the reader picks. localStorage only remembers the last pick. Each built page carries only its framework's slot. The seven frameworks, in Inkline's order, are `docsTheme.frameworks` in `app/app.config.ts`, and the first one, React, is the one `/docs` and the homepage link to: reorder the list, and change the `/docs` redirect in `app/data/old-site.ts` with it.

Each slot holds that framework's code, like the Button page's usage sample:

````md
::framework-switcher
#react

```tsx
<IButton label="Save" color="primary" />
```

#angular

```html
<uf-i-button label="Save" color="primary" />
```

::
````

Inside another component, like the `::steps` on the Installation page, open the switcher with as many colons as that component. With one more, MDC gives the `#react` slots to the outer component, so the switcher shows nothing and the rest of the outer component is lost, without an error from the build. `site.build.test.ts` checks the Installation page for it.

`unframework preview`, which renders the examples on every target, deploys as static sites of its own from `ui/components`, one with every target and one per framework ([its `AGENTS.md`](../../ui/components/AGENTS.md)). A page embeds one of its examples with `::inkline-example` (`app/components/content/InklineExample.vue`):

```md
::inkline-example{example="button/ButtonVariants" title="Button variants"}
::
```

- `example` is the example's folder and name, `<component>/<Name>`, for `ui/components/src/components/<component>/examples/<Name>.example.uf.tsx`. `inkline-examples.test.ts` fails on an id with no such file.
- `title` names the frame, with the framework it shows: "Button variants, in Vue". The test fails without one.
- `controls` shows the example's controls beside it, as a playground.
- `height` is the frame's height in pixels until the example reports its own, 72 by default, and only from 640px wide up when `height-narrow` is set. Set it to the reported height on a tall example, so the page jumps less.
- `height-narrow` is the frame's height in pixels while it's narrower than 640px, until the example reports its own, and `height` by default. Unframework's preview stacks a playground's controls under the example in a frame that narrow, so a playground sets both: the Button's takes `:height="420" :height-narrow="1304"`. The frame's own width decides, not the window's, so a 768px window can get the wide layout and a 1024px one the narrow layout.
- The default slot shows under the frame, like a `::framework-switcher` with the code. Nest the switcher with as many colons as the example.

The frame loads from its target's own preview, `https://<target>.preview.inkline.io`, like `https://vue.preview.inkline.io`. `inklinePreviewOrigin()` in `app/lib/inkline-embed.ts` builds that address, the only place it appears. The preview is the deployed one, not the pull request's own build, so a page shows each example as deployed, not as the pull request changes it.

Its target is the page's framework, and each of the seven has a target of the same name. An example with `controls` on an Astro page shows React, since Astro's static build renders only an example's first props. The frame says so in a note under it, so the page needs no sentence of its own.

The built page holds a placeholder of the frame's height, and the frame loads lazily once the page mounts. It follows the docs' color mode by message, without a reload.

## Framework landing pages

Each framework has a landing page at its own URL, `/react` to `/astro`, for readers who search for one framework's components. One template, `app/pages/[framework].vue`, renders them all from one entry each in `app/data/frameworks.ts`: the install command, the peer dependency and the example come from the installation page, and the meta-framework and the other libraries named in the copy are the entry's own. `frameworks.test.ts` fails when the entries and `docsTheme.frameworks` differ, or when an entry no longer matches the installation page, so a new framework needs an entry there too.

The page validates its segment against the entries, so every other one-segment path stays a 404. It reads the framework from the URL only, never from `useFramework()`, which follows the reader's stored pick once mounted. Each page shows only its own `@inkline/<framework>`, and every docs link on it is `docsPath(…, framework)`, so it lands on that framework's docs. Nothing links to the landing pages yet, so `nuxt.config.ts` adds them to the prerendered routes, and `server/routes/sitemap.xml.ts` lists them after the homepage.

The landing pages' copy is a draft until Alex approves it, before the site goes live on `inkline.io`.

## Sitemap dates and share images

Every URL in the sitemap has a `<lastmod>`: the UTC day of the last commit that changed its source, from `lastModified()` in `server/lib/git.ts`. The homepage dates by `app/pages/index.vue`, each landing page by the later of `app/pages/[framework].vue` and `app/data/frameworks.ts`, and each docs page by its markdown file, so its seven framework copies share one day. A page's `modifiedAt` wins over Git, and a source with no Git date takes the build's day.

The dates need the repository's history. `generate` runs `scripts/fetch-history.mjs` first, which fetches the full history when the clone is shallow, as some hosts' clones are. It never stops the build: when the fetch fails, every page dates by the one commit the clone has, and with no Git at all, by the build day. Its `fetch-history:` line in the build log says which happened.

A shared link shows a 1200 × 630 image. The docs pages generate theirs with nuxt-og-image, at the size `ogImage.defaults` in `nuxt.config.ts` sets, since its own default is 1200 × 600.

The homepage and the seven landing pages share `public/share.png`, `SHARE_IMAGE` in `app/data/site.ts`: a screenshot of the homepage hero with the scene ready, and with the header's links, the button, the scroll hint and the HUD hidden (`.ux-header__nav`, `.ux-header__end`, `.ux-hero .ux-pill-link`, `.ux-hero__scroll`, `.ux-hud`). Take it again when the hero changes, at a 1200 × 630 viewport, and keep it under 300 KB. The scene's particles keep a full 256-color PNG near 400 KB, so the current image is quantized at quality 60, with sharp's `png({ palette: true, quality: 60 })`, to 239 KB. `test:build` checks its size and the share tags on all eight pages.

The homepage hero pours ink behind the Inkline logo, which stands as a solid on its reflection and turns slowly: `ink({ mark: { ...INKLINE_MARK, depth: 0.3 }, views: { desktop: { span: [4.25, 2.75] } } })`. The `depth` gives the logo its thickness, and the desktop span, larger than `ink`'s default of `[3.4, 2.2]`, draws it about a fifth shorter, clear of the copy. Phones keep `ink`'s default view.

`INKLINE_MARK`'s path and size are those of `.github/assets/logo-black.svg`, copied into `app/data/mark.ts`. `test/mark.test.ts` fails when the two differ, so copy the path over when the logo changes. The landing pages keep the plain pour.

## Version select

Both headers have a Version select that shows v5, this site, and lists the older docs sites: v4, v3 and v2, each at `https://v<n>.inkline.io/`. The list is `app/data/versions.ts`, and `app/components/app/VersionSelect.vue` renders it on Nuxt UI's `USelect`. Nuxt names it `AppVersionSelect`, after its folder. It sits before the GitHub link in `SiteHeader`'s actions, on the homepage and the landing pages, and in the docs header (`AppHeaderCTA`), and in the docs header's menu below 768px, under the Framework select (`AppHeaderBody`).

Picking a version opens its site in the same tab. Only a click, or Enter or Space on an option, picks one: the arrow keys move through the open list without leaving the page. Keep it off a native `<select>`, which fires `change` on each arrow key on Windows and Linux.

The homepage and the landing pages paint before Tailwind loads, so `SiteHeader` styles the trigger like its header links. Those rules are unlayered and win over Nuxt UI's, whose text color follows the docs' color mode. The open list follows that color mode, light or dark.

## Running

```bash
pnpm --filter website dev   # nuxt dev with HMR
```

## Build

```bash
pnpm --filter website generate     # static prerender → .output/public
pnpm --filter website test         # source tests: the brand palette, the embed helpers, the embedded
                                   # example ids, the versions, the landing pages' entries, the sitemap's Git dates,
                                   # the add commands, imports and setup the pages show, and the old site's redirects.
                                   # It needs a build first
pnpm --filter website test:build   # after generate: the files the deploy needs, the Version select, no assistant,
                                   # the registry items, framework URLs, titles, links, the sitemap, the markdown twins
                                   # and the landing pages with their share image
pnpm --filter website check:seo    # after generate: the search and AI search checks on every page in the sitemap
pnpm --filter website lighthouse   # after generate: Lighthouse CI on the homepage and five docs pages
```

`generate` is the build that ships. It runs `scripts/fetch-history.mjs`, then the `registry` script, then `nuxt generate`, which fails on any page that doesn't prerender (`nitro.prerender.failOnError`). `build` (node-server) is a local convenience only: it emits no `robots.txt`, `200.html` or `404.html`, all of which the deploy needs.

The site serves each styled component's registry item at `/r/<framework>/<name>.json`, like `/r/vue/button.json`, the same file `@inkline/vue` ships in `dist/registry/`. shadcn's command in the docs reads it from there, by its public URL, and `site.build.test.ts` fails when a URL it shows has no file. `registry` builds the items with `@inkline/components`' own `registry` script and copies them to `public/r/`. So `@inkline/components` is a devDependency, and a host that installs with `--filter website...` gets what the build needs. The items name the package versions in the repository, and those reach npm only when the versions PR merges. Until then, an item on the site can name a version npm doesn't have yet.

## SEO and Lighthouse checks

Both checks come from [`@uxfront/site-checks`](https://www.npmjs.com/package/@uxfront/site-checks), which the other uxfront.com sites share. Both read `.output/public`, so run `generate` first:

- **`check:seo`** reads every page in the sitemap the way a crawler does: titles, descriptions, canonical links, share images, structured data, `sitemap.xml`, `robots.txt` and `llms.txt`. It runs the package's 20 core rules with their defaults, set in [`site-checks.config.mjs`](./site-checks.config.mjs). `sitemap-pages` takes `paths: "lookup"`, since Cloudflare serves a page at both `/a` and `/a/`. It prints one line per rule and exits 1 on any problem. CI's Build Website job runs it after `test:build`.
- **`lighthouse`** runs Lighthouse CI three times on the homepage and five docs pages, with the package's thresholds: an error below 0.95 in the `performance`, `accessibility` and `best-practices` categories, and below 1 in `seo`. [`lighthouserc.mjs`](./lighthouserc.mjs) lists the pages by file name, like `/docs/react/components/button.html`, since the static server Lighthouse CI starts sends `/a` to `/a/`, where `generate` writes no page. Reports go to `.lighthouseci/`. [`lighthouse.yml`](../../.github/workflows/lighthouse.yml) runs it each night through the shared workflow in `uxfront-com/.github`, and only when `main` has moved since the last audit. Run it by hand from the Actions tab at any time.

Turn the performance and accessibility categories back to `error` once the site passes them: **Known gaps** says why they warn.

## Deploy

Two hosts serve the same static site: Vercel, which builds it, and Cloudflare Workers, which CI builds it for and deploys it to.

On Vercel, it's fully static. `vercel.json` sets `NITRO_PRESET=vercel_static`, which writes the Build Output API bundle to `.vercel/output`: `static/` only, no `functions/`. Copy `.env.example` to `.env` for local work. Every `NUXT_PUBLIC_*` value is baked into the HTML at build time, so changing one on Vercel takes a rebuild, not a restart.

Docus's server features have nothing to run on here, so they're off: `mcp.enabled: false` and `docus.assistant.enabled: false`, which also keeps the assistant's button out of the docs header when the build can reach an AI gateway (`VERCEL_OIDC_TOKEN`). A `nitro:config` hook drops the assistant's endpoint from the public runtime config, where Docus writes it even when it's off.

The `/` → `/llms.txt` negotiation for agents and curl is two edge rules in `nitro.vercel.config.routes` in [`nuxt.config.ts`](./nuxt.config.ts), not in `vercel.json`, whose `routes` and `redirects` Vercel ignores once `.vercel/output/config.json` exists. On Vercel builds, Docus now writes the same negotiation as rewrites to `/llms.txt` and `/raw/<path>.md` ahead of those two rules. Any other server-only behavior needs the same treatment or it does nothing; ADR-007 records this as a standing cost.

On Cloudflare, two jobs in [`ci.yml`](../../.github/workflows/ci.yml) deploy the `inkline` Worker on each push to `main` that changes more than guides, and when you run CI by hand on `main`. `Build Website for Cloudflare` runs `pnpm run build` with `WORKERS_CI=1`, and `Deploy Website` runs `wrangler deploy` on the `dist/` it wrote, unless a newer push already has. The build reads the repository variable `NUXT_PUBLIC_AMPLITUDE_API_KEY`, and stops without it, since the site would lose its analytics. The deploy reads the secret `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_ACCOUNT_ID` from the `cloudflare` environment, which only `main` can use. A pull request gets no deploy: Build Website keeps its site as the `website-build` artifact, for any static server.

`wrangler` is a dev dependency here, from the `catalog:`, so the deploy runs the pinned version.

[`wrangler.json`](./wrangler.json) serves `dist/` as static assets, with `404.html` for any path that has no file (`not_found_handling`). The build sets `WORKERS_CI`, which Nitro reads to pick its `cloudflare-module` server preset, even under `nuxt generate`. That preset writes `.wrangler/deploy/config.json`, which Wrangler prefers over `wrangler.json`, so `nuxt.config.ts` sets `nitro.preset` to `cloudflare_pages_static` when `WORKERS_CI` is set:

- It writes `dist/` with a `_headers` file built from `routeRules`, so the security headers and the `/_nuxt/**` cache carry over.
- A `nitro:init` hook drops the `/* /404.html 404` line it writes to `_redirects`, since Workers rejects 404 as a redirect status and fails the deploy.
- The same hook adds a block to `_headers` that sends `X-Robots-Tag: noindex` on `next.inkline.io` only (`NEXT_HOST_HEADERS` in `server/lib/headers.ts`), so that host stays out of search. It names the host, so it never applies to `inkline.io`.
- Keep `NITRO_PRESET` off the build for Cloudflare. `nuxt generate` passes it as an override that wins over `nitro.preset`, and Vercel relies on exactly that.
- The pin applies only under `WORKERS_CI`, so the local and CI `generate` keep writing `.output/public`, which `test:build` reads.

The URLs of the site that was on `inkline.io` before this one redirect with a 301, from the map in [`app/data/old-site.ts`](./app/data/old-site.ts). To add one, add its line to `OLD_PAGES`, with no trailing slash: `oldSiteRules()` makes a rule for both forms, since Cloudflare matches a rule's exact path. A path the map doesn't list goes to its section's page in `OLD_SECTIONS`. The old legal pages, in `OLD_PAGES_WITHOUT_REDIRECT`, answer 404 until they have a page to go to. Cloudflare takes 2,000 exact rules and 100 pattern rules, which `test/old-site.test.ts` counts. To check a deployed site, from this folder:

```bash
node scripts/check-redirects.mjs https://next.inkline.io   # one line per failure, and exits 1 on any
```

The `/` → `/llms.txt` negotiation is Vercel-only, so on Cloudflare `/` always serves the homepage. The Worker's root directory, build and deploy commands and variables live in the Cloudflare dashboard, not in the repo.

## Conventions

- `typescript` is pinned to `catalog:ts6` here: `@vue/compiler-sfc` breaks under the default TS7 catalog.
- Every `@uxfront/*` version is covered by the `@uxfront/*` glob in the root `pnpm-workspace.yaml` `minimumReleaseAgeExclude`, since they're often published days before this app takes them.
- The root `"@nuxt/vite-builder>vite"` override gives the Nuxt builder the vite range it declares, rather than the `catalog:` vite every other package gets. Keep its range on the vite line `@nuxt/vite-builder` declares for the Nuxt in the lockfile.
- `buildDir` is pinned to `.nuxt` in `nuxt.config.ts`. Nuxt 4.6 otherwise moves `build` and `generate` to `node_modules/.cache/nuxt`, where the root type check can't see Nitro's auto-imports.
- `ui.colors.primary: "purple"` resolves onto the purple scale in `app/app.css`, based on the brand mark's `#863bff`. Keep the two in step.
- Only document real, shipped components. The Button's styled page embeds `ui/components`'s `IButton` examples, from `src/components/button/examples/`, with `::inkline-example`.

## Known gaps

- **Lighthouse accessibility:** the category only warns in `lighthouserc.mjs`, since three docs pages score 0.90 to 0.94: Docus's "Copy page" menu button has no accessible name, and the text of the warning callout is below 4.5:1 contrast.
- **Lighthouse performance:** the category only warns in `lighthouserc.mjs`, since the docs pages score 0.78 to 0.81 on CI's runners, where they block the main thread for 0.85 to 1 second. Locally they score 0.98 or more. The homepage scores 0.95.
- **Agent discovery on a static host:** Docus's `nuxt-agent-discovery` prerenders `/openapi.json`, `/sitemap.md` and `/raw/index.md`, and gives every docs page a `<link rel="alternate" type="text/markdown">` to its URL plus `.md`. Only Vercel answers those `.md` URLs, through Docus's rewrites, so on Cloudflare they 404. `/openapi.json` also lists `/.well-known/api-catalog`, which isn't built, and mentions the MCP endpoint, which is off here. `agentDiscovery.robots.aiPolicy: false` in `nuxt.config.ts` keeps `robots.txt` as it was on Docus 5.13, with no `Content-Signal` line and no list of AI crawlers. Only what's prerendered survives on a static host, so check what these files claim when Docus is bumped.

## See also

- [docs/contributing.md](../../docs/contributing.md): repo-wide dev loops.
- [`@uxfront/layer-docs`](https://www.npmjs.com/package/@uxfront/layer-docs): the docs layer.
