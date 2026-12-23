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

Bring `IBadge` and `IBadgeBase` to the Open Components Badge. Both take `accessibleLabel`, which screen readers read in place of the visible text, like "3 unread messages" for a "3", `iconOnly`, which keeps the label for screen readers and shows only the icon, and a `leading` slot for that icon. `IBadgeBase` also takes `color`, `variant` and `size`, and both show them as `data-color`, `data-variant` and `data-size`. In development, a badge with no text, or an `iconOnly` one with no icon, logs a warning. The root was a `<div>` and is now a `<span>` with its text in a `<span data-slot="label">`, so a badge is valid in a button, a heading or a paragraph. If your CSS or your tests select the badge as a `div`, select `.badge` instead, and `IBadgeBase`, which has no styles, now sits in the line of text unless you give it a `display`. `useBadgeRecipe` in `@inkline/theme` changes text colors that were too faint to read. `warning` text is now dark on `solid`, where it was white, and a darker shade on `outline` in light mode, and the text of the semantic `outline` colors is lighter in dark mode. Every size keeps its height, the text stays on one line, and one class of yours can restyle a badge through the recipe's nine `--badge--…` tokens, like `--badge--background`.
