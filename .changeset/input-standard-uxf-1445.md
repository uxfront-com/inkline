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

feat(components): bring IInput to the Open Components standard

`IInput` takes the standard's names beside its old ones. `leading` and `trailing` hold an icon or
text before and after the value, like a currency or a unit, and screen readers skip both, since
they're marked `aria-hidden="true"`. So say what they say in the label or the hint. `prefix` and
`suffix` still work, and fill the same parts, hidden too. `actions` holds buttons that act on the
value, like Show password, after the trailing part, and `Tab` reaches them after the input.
`ariaInvalid` sets `aria-invalid="true"` while an error message shows, as on the other controls, and
`invalid` still works and now sets it too, so the error border and what screen readers hear can't
disagree. `type="textarea"` still renders a `<textarea>`, and `ITextarea` supersedes it.

It renders one `<input>` for every `type`, so switching `type`, like a Show password button does,
keeps the element, its focus and its value. It puts what you pass it and doesn't declare on that
`<input>`: attributes like `inputmode`, `dir` or `data-*`, DOM listeners like `onChange`, and a
`ref`, which holds the `<input>`. They used to land on the root. Your `class` and `style` stay on
its root, which mirrors `size` as `data-size`, and the parts carry `data-slot="leading"`,
`"control"`, `"trailing"` and `"actions"`. With `type="textarea"`, only `class` and `style` reach
anything. A press on the field's icons or padding focuses the input, and an input that has focus
keeps it, without a blur. In development, React, Vue, Svelte, Solid and Qwik warn in the console
when nothing names the input. Angular's package doesn't warn yet, and Astro can't, since it runs no
client code. Astro renders every part, but doesn't run listeners or focus the input from a press.

The headless parts change with it. `IInputControlBase` takes `ariaInvalid`, and what it doesn't
declare, since its root is now one `<input>`. `IInputTextareaBase` takes `ariaInvalid` too, and both
controls carry `data-slot="control"`. `IInputPrefixBase` and `IInputSuffixBase` render
`aria-hidden="true"` and `data-slot="leading"` or `"trailing"`. `IInputBase` focuses the control
from a press on anything in it that isn't focusable.

In `@inkline/theme`, `useInputActionsRecipe()` styles the actions, `.input-actions`, in the Input's
five sizes, `md` by default. Each size puts a logical gap before the buttons and pulls them into the
field's padding, so a small ghost button lines up inside the field without making it taller.
