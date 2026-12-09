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

feat(components): add the Checkbox Group

`ICheckboxGroup` is a `<fieldset>` named by its legend, with a checkbox for each of its `options`.
Its `value` model lists the checked options' values, in the options' order, and you can bind it or
leave it to the group. Every box shares the group's `name`, so its form sends a value for each
checked option. `selectAll` adds a box above the options that's checked when every option is, mixed
when only some are, and checks or clears them all. `size` runs from `xs` to `xl`, `orientation` is
`vertical` or `horizontal`, and `disabled` disables the fieldset and every box in it. Set
`ariaInvalid` while the group's error message shows, and every option reads invalid with it. Link
the hint and the error message with `ariaDescribedby`. The default slot, or `legend`, names the
group, and a consumer's attributes, listeners and ref land on the `<fieldset>`.

`ICheckboxGroupBase`, from `/headless`, is the `<fieldset>` and its `<legend>`, with `disabled`,
`ariaInvalid` and `ariaDescribedby`, and the boxes go in its `options` slot. `ICheckboxGroupItem`
is one box of the group: an `ICheckbox` that shows the `checked` it's given and asks for a change
with `checkedChange`.

In development, React, Vue, Svelte, Solid and Qwik warn in the console when nothing names the
group: no legend text, no `aria-label` and no `aria-labelledby`. Angular's package doesn't warn
yet, and Astro can't, since it runs no client code.

`useCheckboxGroupRecipe` in `@inkline/theme` gains the `xs` and `xl` sizes, so it has the same five
as `useCheckboxRecipe`. Its invalid border now reaches a box that isn't a direct child of its
`.checkbox` label.
