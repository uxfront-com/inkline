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

Add `IAvatar`, from `./styled`, which `npx inkline add avatar` copies into your project, and its base, `IAvatarBase`, from `.`, as the Open Components Avatar does. It shows a person or a team from a photo (`src`, `srcset`, `sizes` and `loading`), and falls back to the `initials` you give it, then to an icon. A photo that fails or is taken away brings the initials back, even when it failed before the page's script ran, and an `<img>` of your own in the `image` slot falls back the same way. `alt` names the whole avatar, and without it screen readers skip the avatar, since the name is usually in text beside it. `status` draws a dot with a shape for `online`, `away`, `busy` and `offline`, and adds its word to the name, which `statusLabel` translates. It takes the recipe's `color`, `variant`, `shape` and `size`. On Astro, which runs no script in the page, a failed photo shows the browser's own frame in Firefox and Safari. In `@inkline/theme`, `useAvatarRecipe()` keeps its options, defaults and look, and now styles the parts `IAvatar` renders. It reads six more tokens, which the design tokens preset defines: `color.background`, `color.success`, `color.error`, `color.warning`, `color.warning-500` and `color.gray-400`. Without that preset, define them, since the build stops on a token it doesn't know.
