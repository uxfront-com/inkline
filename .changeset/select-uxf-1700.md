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

Add `ISelect`, from `./styled`, which `npx inkline add select` copies into your project, and its base, `ISelectBase`, from `.`, as the Open Components Select does. Pass it `options`, where an item is an option, a group with a `label` and its `options`, or `{ separator: true }`, and bind `value`, a string, or an array with `multiple`, which shows each value as a removable Tag. On a phone or a tablet it's the browser's own select, unless `nativeOnTouch` is `false`, and with a mouse its button opens a panel as wide as the field, in the top layer, which flips above when there's no room. Its keys are the standard select's: the arrows, `Home`, `End`, `PageUp`, `PageDown` and typing move the highlight, `Enter` or `Space` picks, `Tab` picks the highlighted option and moves on, and `Escape` closes only the panel, so a Dialog around it stays open. It takes `placeholder`, `disabled`, `readonly`, `required`, `name`, `form` and `autocomplete`, sends its value with a form, goes back to it on a reset, and takes its `id`, `required`, `disabled` and `size` from a Field's slot. `removeLabel`, `removedLabel` and `countLabel` translate what it says, and the `leading`, `selected`, `arrow`, `option`, `icon`, `tag`, `groupLabel` and `separator` slots replace each part. On Astro, a single Select is the browser's own select. In `@inkline/theme`, `useSelectRecipe()` now styles every part of the Select through the standard's `--select--` tokens, with the sizes `xs` to `xl`, and its `solid` variant is now `default`. Its `invalid`, `disabled` and `readonly` axes are gone, since the Select's own attributes style those states, and so are `useSelectPanelRecipe()`, `useSelectOptionRecipe()`, `useSelectChipRecipe()`, `useSelectArrowRecipe()`, `useSelectLabelRecipe()` and `useSelectSeparatorRecipe()`, with their `select-panel`, `select-option`, `select-chip`, `select-arrow`, `select-label` and `select-separator` classes. **Breaking:** if you styled your own select with these recipes, use `ISelect`, or `useSelectRecipe()` with `variant: "default"` in place of `"solid"`, and set the `--select--` tokens to restyle its parts.
