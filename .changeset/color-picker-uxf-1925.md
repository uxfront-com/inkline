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

Add `IColorPicker`, from `./styled`, which `npx inkline add color-picker` copies into your project, and its base, `IColorPickerBase`, from `.`, as the Open Components Color Picker does. Give it an `id` and a `name`, and people type a color as hex, `rgb()`, `hsl()` or `oklch()`, or pick it from a panel with a square and a hue track. A line under the field says the color in words, or what's wrong with it, and a form sends `#rrggbb`. Bind `value` when your code needs it, and listen to `commit` for the color people settle on. Set `alpha` for an opacity track and `#rrggbbaa`, `swatches` for colors of your own, and `inline` for a panel in the page. Its words come from `labels`, in any language. On Astro, which runs no code in the page, it's the browser's own color field when it starts with a color, and a text field that takes hex when it's empty. In `@inkline/theme`, `useColorPickerFieldRecipe()` styles the field, the panel and its buttons. The thumb from `useColorPickerThumbRecipe()` now has a black ring around its white one, in place of its shadow, so it shows on any color.
