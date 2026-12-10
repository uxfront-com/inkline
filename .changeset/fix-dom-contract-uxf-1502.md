---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
"@inkline/astro": patch
"@inkline/theme": patch
---

fix(components): render the Open Components DOM contract in the switch, checkbox, radio group, button and textarea

Five components now render the markup the Open Components standard describes. No prop, export or
recipe axis changes, but CSS of your own that styles the old markup stops matching:

- `ISwitch` renders a `<span data-slot="track" aria-hidden="true">` holding a
  `<span data-slot="thumb">` right after its `<input>`, and draws the switch on them. The `<input>`
  lies over the track, invisible. The control no longer sets `aria-checked`, since
  `role="switch"` and `checked` already announce on and off, and `Enter` no longer flips it, as on a
  native checkbox. `Space` still does. In `@inkline/solid`, the API report of `ISwitch` and
  `ISwitchControlBase` no longer lists `onKeyDown` among their events, since the control has no
  keydown handler of its own any more. An `onKeyDown` you pass still reaches the `<input>`, with
  your other attributes.
- `ICheckbox`, and each box of `ICheckboxGroup`, renders an
  `<svg data-slot="indicator" aria-hidden="true">` with a `check` and a `dash` mark after the box,
  and shows one from the box's `:checked` and `:indeterminate`.
- `IRadioGroup` wraps its radios in a `<div data-slot="options">`, which holds the row or column
  layout, and renders its default slot inside it, after the radios. A disabled group disables its
  radios through the `<fieldset>`, so the radios no longer carry `disabled` themselves.
- `IButton` and `IButtonBase` render the Spinner's markup while loading: an
  `<svg data-slot="spinner" aria-hidden="true">` with a `circle[data-slot=track]` and a
  `path[data-slot=indicator]`. A loading or focusable-disabled button uses `aria-disabled` alone,
  on the server too, so it keeps its focus. Only a button that's `disabled` and neither loading nor
  focusable-disabled gets the native `disabled`.
- `ITextareaControlBase` no longer copies `data-max-rows` onto the `<textarea>`. The root keeps it.

In `@inkline/theme`:

- `useSwitchFieldRecipe()` sizes its `<input>` to the track and draws the track and thumb on the
  `[data-slot="track"]` and `[data-slot="thumb"]` elements, so markup of your own needs them.
- `useCheckboxFieldRecipe()` draws the check and the dash on the `[data-slot="indicator"]` SVG
  instead of as a `background-image` on the box.
- `useRadioGroupRecipe()` lays the radios out on `[data-slot="options"]`.
- `useSpinnerCircleRecipe()` leaves a `circle[data-slot="track"]` out of the spinning arc.
- `useTextareaRecipe()` reads `maxRows` from the root's `data-max-rows`.
