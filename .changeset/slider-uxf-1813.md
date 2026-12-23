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

Add `ISlider`, from `./styled`, which `npx inkline add slider` copies into your project, and its base, `ISliderBase`, from `.`, as the Open Components Slider does. Bind `value`, or `start` and `end` with `range`, whose thumbs keep `minGap` between them. Each thumb is the browser's own `<input type="range">`, so it takes the keyboard, one press on the track, a drag and a touch screen reader, and a form sends and resets it. `commit` fires once at the end of a change. It takes `marks`, a `valueText` for screen readers, an `orientation`, a `color` and a `size`, and it's at least 24px to press, or 44px on a touch screen. `IField`'s label now has an `id`, the Field's `id` with `-label` after it, so a range in a Field can take its name from it. In `@inkline/theme`, a slider with your own markup changes in four ways. The `warning`, `light`, `dark` and `neutral` fills and thumbs have new shades, with 3:1 contrast on the default track, where some were too faint to see. The page scrolls under a finger that crosses the slider, since `useSliderRecipe()` sets `touch-action: pan-y`, or `pan-x` when it's vertical, in place of `none`. Its fill can start anywhere on the track: give the track and the fill `data-slot="track"` and `data-slot="fill"`, the root `data-range`, and set `--slider--start` and `--slider--end`, from 0 to 1. And `disabled` no longer sets `pointer-events: none`, so your slider takes drags while it's disabled unless its script ignores them.
