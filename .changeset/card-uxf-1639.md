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

Add `ICard`, from `./styled`, which `npx inkline add card` copies into your project, and `ICardBase`, from `.`, as the Open Components Card does. It groups what people need to know about one thing under a heading, set by `heading` or, for your router's link, the `headingContent` slot, at the `headingLevel` you pick, `3` by default. The `eyebrow`, `media`, default, `actions` and `footer` slots are optional, and only those you give render. `element` renders an `article`, the default, a `section` or a `div`, and in a list you put each card in an `<li>` of your own. Give it an `href`, and pressing anywhere on the card follows its link while the Buttons in `actions` still do their own job. It needs no script, so it works the same on Astro. `useCardRecipe` in `@inkline/theme` now also styles the parts the Card renders, by their `data-slot`, and nobody's card changes unless it already has children with those `data-slot` values.
