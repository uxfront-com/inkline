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

Add `IPlaceholder`, from `./styled`, which `npx inkline add placeholder` copies into your project, and its base, `IPlaceholderBase`, from `.`, as the Open Components Placeholder does. It marks where content will go on a page that isn't finished, like a picture in a wireframe, and `label`, or the default slot, says what. It's as wide as its container, a class of yours sets its height or its ratio, and with neither it's still 34px high. Screen readers read the label as text. In `@inkline/theme`, `usePlaceholderRecipe` looks different where you already use it. It faded everything to 0.75 opacity, which took the label under the 4.5:1 that WCAG asks for on some dark Cards, and the label now has the full color of the text around it. Its dashed edge was `gray-300`, or `gray-600` in dark mode, as low as 1.7:1. It's now `gray-500` in both, with at least 3:1 on the page and on every Card. It stands out more in most places, and a little less on a dark Card in light mode. Long labels wrap in the middle of the box, and nothing is clipped, so a picture you put in one is no longer cut to its round corners. In print, the label is black on white, so it reads on paper from a dark page too. To get the old look back, pass `{ base: { borderColor: "@color.gray-300", opacity: "0.75", overflow: "hidden", "&:dark": { borderColor: "@color.gray-600" } } }` as the recipe's `options`.
