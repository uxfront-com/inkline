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

Add `IStepper`, from `./styled`, which `npx inkline add stepper` copies into your project, and its base, `IStepperBase`, from `.`, as the Open Components Stepper does. It shows people which step of a longer task they're on, what's done and what's left, and takes them back to a step they've reached. Pass it `steps` and a `label`, and set `value` to the current one. A step's `status` is `done` or `error`, and `optional` says people can leave it out. Each state looks different without its color, and screen readers hear it in words, which `labels` translates. A step people can go to is a link when it has an `href`, and a button that sets `value` when it doesn't. The others are plain text, with no tab stop. With little room, a horizontal Stepper shows its marks under one line that names the current step, and pressing the line opens the whole list. A vertical one shows every name at any width. On Astro, which runs no code in the page, the links and that line work and the buttons do nothing, so give each step an `href` there. In `@inkline/theme`, `useStepperRecipe()` styles it, in two colors and three sizes, with 13 `--stepper--` tokens to restyle it with one class.
