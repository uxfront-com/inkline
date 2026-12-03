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

feat(components): bring the Switch to the Open Components standard

`ISwitch` and `ISwitchControlBase` take two new props. `ariaInvalid` sets `aria-invalid="true"` on
the native control, so set it while the switch's error message shows, and link the message with
`ariaDescribedby`. `value` is what the form sends under `name` while the switch is on, and it
defaults to `on`, as the browser's does.

The Switch shows its size in `data-size` on its `<label>`, and marks its parts with `data-slot`:
`control` on the `<input>` and `label` on its text. In development, React, Vue, Svelte, Solid and
Qwik warn in the console when nothing names the switch: no label with text, no `ariaLabel` and no
`aria-labelledby`. Angular's package doesn't warn yet, and Astro can't, since it runs no client
code.

`useSwitchRecipe()` and `useSwitchFieldRecipe()` in `@inkline/theme` take two new sizes, `xs` and
`xl`, so the Switch has the same five sizes as the Button. `xs` draws a 28 × 16px track and `xl` a
52 × 28px one, at 16px text, and `md` stays the default.
