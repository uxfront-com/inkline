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

Add `IToggleGroup`, from `./styled`, which `npx inkline add toggle-group` copies into your project, and its three base parts, `IToggleGroupBase`, `IToggleGroupRadioBase` and `IToggleGroupButtonBase`, from `.`, as the Open Components Toggle Group does. People pick from two to five short options, like a view or a text style, and see the effect at once. Pass it `options` and a `label`, and bind `value`. One option is on at a time, as native radios that send their value with a form under `name` and go back to the first one when the form resets. With `multiple` any number can be on, as buttons with `aria-pressed`, and `value` is an array. The `leading` slot draws an icon before each label, `iconOnly` keeps the label for screen readers alone, and `orientation` set to `vertical` stacks the items. On Astro people can pick one, and `multiple` needs another framework's island. In `@inkline/theme`, a pressed toggle from `useToggleRecipe()` looks different: it swaps its fill and text for a pair with strong contrast, where it took the hover fill and people couldn't tell on from hover. The `light` and `dark` colors in `outline` and `ghost` now take a soft tint on hover, where they swapped to the opposite surface. A long label wraps, where it ran off the screen, the same look applies to a `.toggle` label while the radio or checkbox inside it is checked, and a pressed toggle shows in Windows contrast themes. Toggles inside `useToggleGroupRecipe()` are at least 44 × 44px on touch screens.
