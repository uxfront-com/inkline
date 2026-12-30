---
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
"@inkline/theme": minor
---

Add `IAppLayout`, from `./styled`, which `npx inkline add app-layout` copies into your project, and its base, `IAppLayoutBase`, from `.`, as the Open Components App Layout does. It's the frame around every page of an app. The Navbar goes in the `header` slot, the Sidebar in `sidebar`, your page in the default one, a panel that supports the page in `aside` and the page's footer in `footer`, and they show in that order. It renders the page's one `<main>` and a skip link, the first thing `Tab` reaches, which `skipLabel` names. Following the link moves focus to the `<main>`, and on Astro it's a plain link there. The page scrolls under a header that stays, and the side panels stay beside it, on a screen at least 768px wide and 480px tall. `scroll="content"` makes the frame as tall as the screen and scrolls the content inside it, and `footerAnchor="frame"` puts the footer across the bottom, under the side panels. `asideLabel` names the end panel. Under 768px the frame is one column, with the end panel under the content. In `@inkline/theme`, `useAppLayoutRecipe()` is new, with its `--app-layout--…` tokens.
