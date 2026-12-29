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

Add `IAvatarGroup`, from `./styled`, which `npx inkline add avatar-group` copies into your project, and `IAvatarGroupBase`, from `.`, as the Open Components Avatar Group does. It's a named list of overlapping faces: give it `people`, each an `AvatarGroupPerson` with a `value` and a `name`, and name the list with `label` or `ariaLabelledby`. It shows the first `max`, `5` by default, with the first face on top, then a count like "+3" that opens a panel with the names of the rest, by mouse, touch or keyboard, and on Astro too. `total` counts people your app hasn't loaded, `countHref` makes the count a link to a page with everyone, and `plain` makes it plain text. `size`, `shape`, `color` and `variant` set the look of every face, and the `person` slot draws one your way, like in a router's link. When the face or name that has focus goes away, focus moves to the one in its place, except on Astro, which runs no script. `personLabel`, `peopleLabel`, `restLabel` and `closeLabel` translate its words. In `@inkline/theme`, `useAvatarGroupRecipe()` keeps its options and defaults and now styles the parts `IAvatarGroup` renders. Avatars directly inside your own `.avatar-group` markup look the same in left-to-right text, and in right-to-left text they now overlap the right way around, so remove any margin you added to fix that.
