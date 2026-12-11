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

feat(components): add the Field, and `required` on the Switch

`IField` and, from `./headless`, `IFieldBase` give one form control its label, its hint and its
error message, and tie them to it for assistive technologies, as the Open Components Field does.
The Field's default slot hands the control the props to put on it: `id`, `ariaDescribedby`,
`ariaInvalid`, `required`, `disabled` and `size`, and a Radio Group's `hint` and `error`. Spread or
bind them onto the control, and set `size` on the Field rather than the control.

- `id` is required. The label's `for` and the ids of the hint and error come from it.
- `control` says what the Field holds: `text` (the default), `checkbox`, `switch`,
  `checkbox-group` or `radio-group`. It sets where the label, hint and error go, and the root
  mirrors it as `data-control`, with `size` as `data-size`.
- A Checkbox, a Checkbox Group and a Radio Group name themselves, so the Field gives them no
  label. A Radio Group renders the Field's hint and error itself, and a Checkbox Group never gets
  `required`.
- The error is only in the page while it's set, and the control is `aria-invalid` only then.
- In development, it warns when it has no `id`, a `label` its control doesn't take, a native
  checkbox or radio, or other than one control.

The types `FieldProps`, `FieldBaseProps`, `FieldControl` and `FieldControlProps` come with them.

`ISwitch` and `ISwitchControlBase` take `required`, which they put on the native `<input>`.

In `@inkline/theme`, `useFieldRecipe()` styles the Field's label, hint and error, and lays them out
around the control, with a `size` axis from `xs` to `xl`. It never styles the control.
