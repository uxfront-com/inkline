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

Add `ITagGroup`, from `./styled`, which `npx inkline add tag-group` copies into your project, and `ITagGroupBase`, from `.`, as the Open Components Tag Group does. It's a named list of Tags: give it `tags`, each with a `value` and a `label`, and name it with `label` or with `ariaLabelledby`, the id of a visible heading. It wraps onto as many rows as it needs, in the Tag's five sizes, `md` by default, and keeps rows far enough apart that no tag's hit area covers another, further on a touch screen. With `removable`, each tag's remove button fires `remove` with its entry, and the group keeps the tag until you drop it from `tags`. Then focus moves to the next tag's remove button, the element whose id you give `fallbackFocus`, the previous tag's, or the empty state, and the page's live region says "Bug removed". `removeLabel` and `removedLabel` are templates, `"Remove {label}"` and `"{label} removed"` by default, and `emptyLabel` is what it says with no tags, `"No tags"` by default. The `tag`, `leading` and `empty` slots fill each tag's label and icon and the empty state, and `ITagGroupBase` takes an `item` slot that replaces each whole tag. On Astro the group renders in full, and its remove buttons do nothing without a script of your own. `useTagGroupRecipe` in `@inkline/theme` styles it through the standard's five `--tag-group--…` tokens, which one class of yours can set.
