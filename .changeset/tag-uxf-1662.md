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

Add `ITag`, from `./styled`, which `npx inkline add tag` copies into your project, and `ITagBase`, from `.`, as the Open Components Tag does. It's a label for what something is about, set by `label` or the default slot, in five sizes from `xs` to `xl`, `md` by default, with an optional `leading` icon. Give it an `href` and its label is a link. Make it `removable` and it gets a remove button named "Remove" and the label, or the whole name you give `removeLabel`, which fires `remove` and leaves taking the tag away to you. `disabled` drops the remove button and turns the link off, and `readonly` drops the remove button and keeps the link. On Astro the remove button renders and does nothing without a script of your own. `useTagRecipe` in `@inkline/theme` styles it through the standard's eleven `--tag--…` tokens, which one class of yours can set.
