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

Add `INavbar`, from `./styled`, which `npx inkline add navbar` copies into your project, and its base, `INavbarBase`, from `.`, as the Open Components Navbar does. It's the bar at the top of a site. Your brand goes in the `brand` slot, the Navigation Menu in the default one, a search form in `search` and a few links and buttons in `actions`, and they show in that order. Under 640px, the search folds behind a button, which the browser opens with no script, so it works on Astro and before your page's script runs. The `toggle` slot takes a button of your own in its place, like one named in another language, and hands it `controls`, the `id` it opens. With `position="sticky"`, the bar stays at the top of a screen at least 480px tall, and keeps what has focus and the headings people jump to clear of it. While it stays, `--navbar--height` on the page is its height, but not on Astro, where 7rem stands in. `color` is `light`, `dark` or `neutral`: give the Navigation Menu inside the same one. In `@inkline/theme`, `useNavbarRecipe()` is new, with its `--navbar--…` tokens.
