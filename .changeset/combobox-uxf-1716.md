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

Add `ICombobox`, from `./styled`, which `npx inkline add combobox` copies into your project, and its base, `IComboboxBase`, from `.`, as the Open Components Combobox does. It's a text field that suggests options from a list as people type. Pass it the same `options` as `ISelect`, and bind `value`, a string, or an array with `multiple`, which shows each value as a removable Tag. Typing narrows the list, ignoring case and accents, and picks nothing until people choose an option, or type its whole label. `allowCustomValue` keeps any text as the value, and `creatable` ends the list with an option that adds what people typed and fires `create`. To search on a server, set `filter` to `false`, bind `text` and pass the options that match. The arrows, `PageUp` and `PageDown` move the highlight, `Enter` and `Tab` pick it, and `Escape` closes the panel, then clears the text, so a Dialog around it stays open. It sends its value with a form through a hidden `<select>`, goes back to its first value on a reset, and takes its `id`, `required`, `disabled` and `size` from a Field's slot. Its panel, options and tags take the Select's `--select--` tokens, so one class restyles both. On Astro it shows and submits its value, and opens nothing, so put another framework's Combobox in an island there. In `@inkline/theme`, `useComboboxRecipe()` adds the `combobox` class, which goes beside the `select` one, and three `--combobox--empty--` tokens for the text shown when nothing matches.
