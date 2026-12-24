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

Add `IAlert`, from `./styled`, which `npx inkline add alert` copies into your project, and its base, `IAlertBase`, from `.`, as the Open Components Alert does. It tells people something they need to know or fix, right on the page. Its `type` is `info`, `success`, `warning` or `error`, and picks its color, its icon and the word screen readers hear first, which `typeLabels` translates. `heading` is a short first line, and a real heading once you set `headingLevel`. The message goes in the default slot, and Buttons and links in `actions`. An alert is quiet by default. For one that has just appeared, `announce="polite"` says it once through the page's live region, and `announce="assertive"` interrupts, for what can't wait. On Astro, `polite` says nothing, since that package runs no code in the page. `closable` adds a close button, named by `closeLabel`, which fires `close`: your app removes the alert and moves focus. In `@inkline/theme`, `useAlertRecipe()` styles it, as `outline`, `soft` or `subtle` and in three sizes, with seven of the standard's `--alert--` tokens and `--alert--font-size` to restyle it with one class. The `callout` recipes stay as they are. Two messages announced at once, like two toasts or two alerts, are now always read out in order.
