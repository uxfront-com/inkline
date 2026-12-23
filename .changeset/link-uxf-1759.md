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

Add `ILink`, from `./styled`, which `npx inkline add link` copies into your project, and its base, `ILinkBase`, from `.`, as the Open Components Link does. It takes people to a page, a section or a file, with its text in `label` or the default slot, and an optional decorative icon in `leading` and `trailing`. `variant` is `inline` by default, underlined for a sentence, or `standalone`, for a menu or a list of links, with at least 24 × 24px to press. `color` is `primary` by default, or `neutral`, which takes the color of the text around it. With `target="_blank"`, it ends with the words "(opens in new tab)", or the ones you give `newTabLabel`. Its root is the `<a>`, so `rel`, `download`, `aria-current` and a router's click handler land on it, and it works the same on Astro, since it needs no script. `useLinkRecipe` in `@inkline/theme` styles it through the standard's eight `--link--…` tokens, which one class of yours can set.
