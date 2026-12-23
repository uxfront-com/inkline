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

Add `IProgress`, from `./styled`, which `npx inkline add progress` copies into your project, and its base, `IProgressBase`, from `.`, as the Open Components Progress does. It shows how far along a task is, or that it's running while nobody knows how far. Pass what's done as `value` and the whole as `max`, `100` by default, in your own unit, and screen readers get a whole percentage, rounded down, which is 100 only once the task is done. Leave `value` out, or pass `null`, and the bar moves without exposing a value. Name it with `ariaLabelledby` or `label`, say the value in words with `valueText`, and pick one of nine colors and five sizes. The bar announces nothing, so your page says what started and how it ended. In `@inkline/theme`, four fills of `useProgressBarRecipe` change shade, since they were too faint against the default track: `warning` is darker in light mode, `neutral` is darker in light mode and lighter in dark mode, and `light` and `dark` are now two grays that change with the mode, where each had one shade for both. Every fill now has a contrast of at least 3:1 there. Its horizontal animations and `inverted` follow the closest `dir`, so they mirror in right-to-left pages, and both recipes stay visible in forced colors mode. With reduced motion, an unknown bar fades in place across the whole track.
