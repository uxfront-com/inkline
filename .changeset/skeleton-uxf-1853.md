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

Add `ISkeleton`, from `./styled`, which `npx inkline add skeleton` copies into your project, and its base, `ISkeletonBase`, from `.`, as the Open Components Skeleton does. It holds the place of content while it loads. Pick what it stands in for with `shape`, which is `text` by default, `circle` or `block`, and pass the number of `lines` a text has. Each line is exactly as tall as a line of the text around it, so nothing moves when the text arrives, and a class sets the size of a circle or a block. It's hidden from screen readers and announces nothing, so your page says what's loading and how it ended. In `@inkline/theme`, `useSkeletonRecipe` looks different where you already use it. Its pulse ran for as long as the skeleton showed, and it now ends after two, 4 seconds in all. Its dark fill was `gray-800`, which nobody could see on a dark card, and it's now the lighter `gray-700`. The pulse also stops with reduced motion, the fill has at least 3:1 and no pulse for people who ask for more contrast, and it stays visible in forced colors mode. Its `size` has one new value, `auto`, which sets no height. The recipe now reads the `contrast-more` modifier as well as `dark`, and `useModifiersPreset` registers both.
