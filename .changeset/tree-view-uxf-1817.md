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

Add `ITreeView`, from `./styled`, which `npx inkline add tree-view` copies into your project, and its base, `ITreeViewBase`, from `.`, as the Open Components Tree View does. Pass `items`, each with an `id`, a `label` and its own `children`, and a `label` that names the tree. People open and close branches with a press or the arrow keys, and go to an item by typing its name. Bind `expanded` and `selected` when your code needs them, and set `selection` to `multiple` for checkboxes, or to `none`. A branch with `lazy` fires `load` with its id when it needs its items: set its `children`, or `failed`, and people can try again. An item with an `href` is a link. It takes a `size`, an `icon` and an `item` slot, and one class that sets its `--tree-view--` tokens restyles it. On Astro, which runs no code in the page, the branches in `expanded` show and a press follows a link, but nothing opens or closes, and the keyboard reaches only one item. In `@inkline/theme`, `useTreeViewRecipe()` styles it.
