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

feat(components): bring the Checkbox to the Open Components standard

`ICheckbox` and `ICheckboxControlBase` take two new props. `ariaInvalid` sets `aria-invalid="true"`
on the native control, so set it while the checkbox's error message shows, and link the message
with `ariaDescribedby`. `value` is what the form sends under `name` while the box is checked, and it
defaults to `on`, as the browser's does.

`ICheckbox` now puts what you pass it and doesn't declare on its `<input>`: attributes like
`data-*` or `title`, DOM listeners like `onChange` and `onClick`, and a `ref`, which holds the
`<input>`. Your `class` and `style` stay on its `<label>`. Astro renders on the server only, so it
places the attributes and drops the listeners and the `ref`.

The Checkbox shows its size in `data-size` on its `<label>`, and marks its parts with `data-slot`:
`box` on the `<input>` and `label` on a new `<span>` around its text. In development, React, Vue,
Svelte, Solid and Qwik warn in the console when nothing names the checkbox: no label with text, no
`ariaLabel` and no `aria-labelledby`. Angular's package doesn't warn yet, and Astro can't, since it
runs no client code.

`useCheckboxRecipe()` and `useCheckboxFieldRecipe()` in `@inkline/theme` take two new sizes, `xs`
and `xl`, so the Checkbox has the same five sizes as the Button and the Switch. `xs` draws a
`0.75rem` box beside `@font-size.xs` text, and `xl` a `1.5rem` box beside `@font-size.lg` text,
each inside the same `1.5rem` hit area. `md` stays the default.
