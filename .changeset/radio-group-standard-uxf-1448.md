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

feat(components): bring the Radio Group to the Open Components standard

`IRadioGroup` and `IRadioGroupBase` now render a `<fieldset role="radiogroup">` named by a visible
`<legend>`, in place of a `<div role="radiogroup">` named through `aria-label`. Both take three new
props: `hint`, help for the whole group, and `error`, which marks the group `aria-invalid` while
it's set, each shown above the radios and linked with `aria-describedby`, beside your own
`ariaDescribedby`, and `disabled`, which disables the fieldset. `IRadioGroup` also takes `required`,
which makes every radio required, and a default slot, rendered inside the fieldset after the radios,
for content that belongs to the question, like a text field for an Other option.

The ids of the legend, hint and error come from `name`: `<name>-legend`, `<name>-hint` and
`<name>-error`, so give each group on a page its own `name`. The group shows its size and orientation
in `data-size` and `data-orientation`, each radio's `<label>` its size in `data-size`, and the parts
carry `data-slot`: `legend`, `hint`, `error`, `radio` on each `<label>`, `control` on each `<input>`
and `label` on its text. In development, React, Vue, Svelte, Solid and Qwik warn in the console when
the group's legend is empty. Angular's package doesn't warn yet, and Astro can't, since it runs no
client code.

`useRadioRecipe()`, `useRadioFieldRecipe()` and `useRadioGroupRecipe()` in `@inkline/theme` take two
new sizes, `xs` and `xl`, so the Radio Group has the same five sizes as the Button, the Checkbox and
the Switch. `xs` draws a `0.875rem` circle beside `@font-size.xs` text in a `1.5rem` row, and `xl` a
`1.25rem` circle beside `@font-size.md` text in a `3rem` row. `md` stays the default. The group's
invalid rings and the rows' 44px touch height now also apply on Angular, whose host elements sat
between each `<label>` and its `<input>`.

**Migrating.** `label` is now `legend` on `IRadioGroup` and `IRadioGroupBase`, and the group's
`name` and `legend` are required:

```diff
- <IRadioGroup label="Fruit" options={options} />
+ <IRadioGroup name="fruit" legend="Fruit" options={options} />
```
