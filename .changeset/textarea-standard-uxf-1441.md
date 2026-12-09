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

feat(components): add ITextarea, to the Open Components standard

`ITextarea` is a native `<textarea>` for text over several lines, styled by the Textarea recipe,
with the Input's `color`, `variant` and five sizes. `value` is a model, so bind it or leave it to
the browser, and the form sends the text under `name` either way. A form reset puts back the text it
was mounted with, and the model, the count and `aria-invalid` follow. A reset the page cancels
leaves the text as it is. It shows 3 rows by default, and
`rows` sets how many. `autoGrow` grows it with its text up to `maxRows` rows, and browsers without
`field-sizing: content` grow it from client code. `limit` shows a count under the text, which says
how many characters are left or how many too many, counted in code points. Over the limit, the
textarea is invalid, and nothing it takes is cut off, since it never sets `maxlength`. Screen
readers hear the count once people pause near the limit, through the page's one polite live region.
`ariaInvalid` sets `aria-invalid="true"` while its error message shows.

It puts what you pass it and doesn't declare on its `<textarea>`: attributes like `dir` or
`data-*`, DOM listeners like `onChange`, and a `ref`, which holds the `<textarea>`. Your `class` and
`style` stay on its root `<div>`, which mirrors `size`, `rows`, `autoGrow`, `maxRows` and `limit` as
`data-size`, `data-rows`, `data-auto-grow`, `data-max-rows` and `data-limit`. The headless entry
exports its parts, `ITextareaBase`, `ITextareaControlBase` and `ITextareaCountBase`. In development,
React, Vue, Svelte, Solid and Qwik warn in the console when nothing names the textarea, and when it
has a `limit` but no `id`. Angular's package doesn't warn yet, and Astro can't, since it runs no
client code. Astro renders the count, but doesn't update it, grow the textarea or run listeners.

`IInput`'s `size` takes `xs` and `xl` too, and its prefix and suffix follow it.

In `@inkline/theme`, `useInputRecipe()`, `useTextareaRecipe()` and their prefix and suffix recipes
take two new sizes, `xs`, with a `1.5rem` minimum height and `@font-size.xs` text, and `xl`, with a
`3rem` one and `@font-size.md` text. `md` stays the default, and `useInputDateRecipe()` keeps `sm`,
`md` and `lg`. `useTextareaRecipe()` also styles a count, `.textarea-count`, under the text at the
end of the field, in the field's muted text color, and mixes in `@color.error` over the limit
(`data-over-limit`), which keeps 4.5:1 on every color and variant in both modes.

The field recipes now read the native control's `aria-invalid="true"`, `readonly` and `disabled`
through any element between it and the wrapper, like Angular's component hosts, with
`.input:has(.input-field[aria-invalid="true"])` and its siblings. They used to read only a direct
child.
