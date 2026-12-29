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

Add `IEmptyState`, from `./styled`, which `npx inkline add empty-state` copies into your project, and its base, `IEmptyStateBase`, from `.`, as the Open Components Empty State does. It stands where content would be, like a list with no items or a search that finds nothing, and says why there's none. `heading` says what's missing, and is a real heading once you set `headingLevel`. The explanation goes in the default slot, a picture in `media`, where screen readers skip it, and Buttons and links in `actions`. It's quiet by default. For one that has just appeared, `announce="polite"` says its heading and its text once through the page's live region. On Astro, it says nothing, since that package runs no code in the page. It never moves focus, and its heading can take focus from your code, for when people delete the last item. In `@inkline/theme`, `useEmptyStateRecipe()` styles it, in three sizes, with seven `--empty-state--` tokens to restyle it with one class. It takes the text color of the page, Card or Table it's in, and stays centered in the part of a wide Table people see.
