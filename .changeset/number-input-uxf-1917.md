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

Add `INumberInput`, from `./styled`, which `npx inkline add number-input` copies into your project, and its base, `INumberInputBase`, from `.`, as the Open Components Number Input does. People type an amount the way their language writes it, like `1.234,5` in German, or step it with the arrow keys and two buttons, and a line under the field says what's wrong with it. Nothing changes what they typed: a number past `min` or `max`, or between two steps, is an error, and the scroll wheel leaves it alone. `value` holds a number, or `null` for an empty field, and `commit` fires once a change ends. A form sends the plain number under `name`, and can't be sent with one the rules refuse. `locale` sets the separators and the digits, `labels` the words, and `leading` and `trailing` hold a unit. Before the script runs, and always on Astro, it's the browser's own number field, which a form sends too. In `@inkline/theme`, `useNumberInputRecipe()` is new, and draws the buttons and the error beside the Input's own recipes.
