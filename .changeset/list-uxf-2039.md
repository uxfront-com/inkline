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

Add `IList`, from `./styled`, which `npx inkline add list` copies into your project, and its base, `IListBase`, from `.`, as the Open Components List does. It shows things of one kind in rows, like members, messages or files. Each entry in `items` has an `id` and a `label`, and can have a `description`, a `meta` and an `href`, which makes the whole row a link. The `media`, `labelContent`, `description`, `meta` and `actions` slots each get your own row, typed, and buttons in `actions` do only their own job. Your router's link or a `<button>` in `labelContent` stretches over the row too. Set `current` to a row's `id` to mark the row people are on, `element="ol"` when the order means something, `size` and `divided` for its look, and name it with `label` or `ariaLabelledby`. It always has `role="list"`, so Safari still says how many rows there are, and focus stays on a row's control when a refetch replaces its data. The `ListItem` type comes from `.`. In `@inkline/theme`, `useListRecipe()` styles it, and one class that sets its `--list--` tokens restyles it. The `useMedia…` recipes are unchanged.
