# @inkline/qwik

## 0.3.0

### Minor Changes

- 5124e95: feat(components): add the Field, and `required` on the Switch
  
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
  
  `ISwitch` and `ISwitchControlBase` take `required`, which they put on the native `<input>`.
  
  In `@inkline/theme`, `useFieldRecipe()` styles the Field's label, hint and error, and lays them out
  around the control, with a `size` axis from `xs` to `xl`. It never styles the control.
- ef7c8bc: feat(components): add the Spinner, and render it in the Button's loading state
  
  `ISpinner` and, from `./headless`, `ISpinnerBase` render the Open Components Spinner: an
  `<svg viewBox="0 0 16 16" aria-hidden="true">` with a `circle[data-slot=track]` and a
  `path[data-slot=indicator]`, drawn in `currentColor`. They take no props. A class or an attribute
  you pass lands on the `<svg>`. `ISpinner` adds the `spinner` class and the spinner circle recipe,
  so it turns, pulses instead when someone prefers reduced motion, and is `1em` wide, the size of the
  text around it.
  
  Say what's loading in text beside it, like a status message: the Spinner itself says nothing.
  
  `IButton` renders `ISpinner` while it's loading, and `IButtonBase` renders `ISpinnerBase`, in place
  of a copy of the same markup. The Button's markup is the same, but for the classes on the
  spinner's `<svg>`.
  
  In `@inkline/theme`:
  
  - `useSpinnerCircleRecipe()` adds the `--spinner--size` variable, `1em` by default, and its
    `inherit` size reads it, so a class on the spinner or around it sets another size.
  - `useButtonRecipe()` hides a loading button's content and centers its spinner without a child
    combinator before the spinner, so they also match when a host element sits between the button
    and the spinner, as on Angular.

### Patch Changes

- 6681ac7: fix(components): render the Open Components DOM contract in the switch, checkbox, radio group, button and textarea
  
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

## 0.2.0

### Minor Changes

- ef78aba: feat(components): add the Checkbox Group
  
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
- f85923a: feat(components): bring the Checkbox to the Open Components standard
  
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
- 0230176: feat(components): remove IInput's type="textarea", prefix, suffix and invalid
  
  Remove the names `IInput` had before the Open Components standard. `type` now takes only the text
  types, `"text"`, `"email"`, `"password"`, `"search"`, `"tel"` and `"url"`, so `type="textarea"` is a
  type error, and the `IInputTextareaBase` headless part is gone. The `prefix` and `suffix` slots and
  the `invalid` prop are gone too. `ariaInvalid` already set `aria-invalid="true"` and the error
  border, and it now also sets the recipe's `invalid` axis on the root, so an invalid field looks the
  same as before.
  
  **Breaking:** change each one to its replacement, shown here in React:
  
  - `<IInput type="textarea" />` becomes `<ITextarea />`, which adds rows, a count and growing with
    its text. The headless `IInputTextareaBase` becomes `ITextareaBase` around an
    `ITextareaControlBase`.
  - `prefix` becomes `leading`, and `suffix` becomes `trailing`, which fill the same parts:
    `<IInput prefix={<>$</>} suffix={<>USD</>} />` becomes
    `<IInput leading={<>$</>} trailing={<>USD</>} />`. Solid takes the same props. In Vue, Svelte and Astro, rename the slot, like `<template #leading>`
    in Vue. In Qwik, `prefix$` becomes `leading$`, and `suffix$` becomes `trailing$`.
  - `invalid` becomes `ariaInvalid`: `<IInput invalid />` becomes `<IInput ariaInvalid />`. Link the
    error message with `ariaDescribedby`.
- 190ad9f: feat(components): bring IInput to the Open Components standard
  
  `IInput` takes the standard's names. `leading` and `trailing` hold an icon or text before and after
  the value, like a currency or a unit, and screen readers skip both, since they're marked
  `aria-hidden="true"`. So say what they say in the label or the hint. `actions` holds buttons that
  act on the value, like Show password, after the trailing part, and `Tab` reaches them after the
  input. `ariaInvalid` sets `aria-invalid="true"` while an error message shows, as on the other
  controls, and the error border follows it, so what people see and what screen readers hear can't
  disagree.
  
  It renders one `<input>` for every `type`, so switching `type`, like a Show password button does,
  keeps the element, its focus and its value. It puts what you pass it and doesn't declare on that
  `<input>`: attributes like `inputmode`, `dir` or `data-*`, DOM listeners like `onChange`, and a
  `ref`, which holds the `<input>`. They used to land on the root. Your `class` and `style` stay on
  its root, which mirrors `size` as `data-size`, and the parts carry `data-slot="leading"`,
  `"control"`, `"trailing"` and `"actions"`. A press on the field's icons or padding focuses the
  input, and an input that has focus keeps it, without a blur. In development, React, Vue, Svelte,
  Solid and Qwik warn in the console when nothing names the input. Angular's package doesn't warn yet,
  and Astro can't, since it runs no client code. Astro renders every part, but doesn't run listeners
  or focus the input from a press.
  
  The headless parts change with it. `IInputControlBase` takes `ariaInvalid`, and what it doesn't
  declare, since its root is now one `<input>`, which carries `data-slot="control"`.
  `IInputPrefixBase` and `IInputSuffixBase` render `aria-hidden="true"` and `data-slot="leading"` or
  `"trailing"`. `IInputBase` focuses the control from a press on anything in it that isn't focusable.
  
  In `@inkline/theme`, `useInputActionsRecipe()` styles the actions, `.input-actions`, in the Input's
  five sizes, `md` by default. Each size puts a logical gap before the buttons and pulls them into the
  field's padding, so a small ghost button lines up inside the field without making it taller.
- dc53256: feat(components): bring the Radio Group to the Open Components standard
  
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
- 887a8b3: feat(components): put a consumer's attributes, listeners and ref on the switch's input
  
  `ISwitch` now puts what you pass it and doesn't declare on its `<input>`: attributes like
  `aria-labelledby`, `data-*` or `title`, DOM listeners like `onChange`, `onClick` and `onKeyDown`,
  and a `ref`, which holds the `<input>`. Your `class` and `style` stay on its `<label>`. Until now,
  all of them landed on the `<label>`. Astro renders on the server only, so it places the attributes
  and drops the listeners and the `ref`.
- 21e460f: feat(components): bring the Switch to the Open Components standard
  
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
- 42facca: feat(components): add ITextarea, to the Open Components standard
  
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

### Patch Changes

- 61c435d: chore(deps): build the components with Unframework 0.7.2
  
  The Qwik components now pass a label's value into their slot's fallback as it renders, instead of
  holding it as a signal, which Unframework changed to keep Qwik's render scheduler out of a loop.
  The label still updates when you change it, and the components' API is the same. The other six
  packages build the same output as before.

## 0.1.0

### Minor Changes

- d0c2ef8: feat(components): add Checkbox component
  
  Add `ICheckbox` (and its headless parts `ICheckboxBase` + `ICheckboxControlBase`), a labelled
  boolean control styled with the Styleframe `checkbox` and `checkbox-field` recipes. It wraps a native
  `<input type="checkbox">` inside a `<label>` for implicit label association and free APG semantics
  (`role="checkbox"`, `Space` toggle, focus, disabled). A two-way `checked` model drives the box.
  
  `indeterminate` renders the partially checked ("mixed") state, which exposes `aria-checked="mixed"`.
  A `readonly` prop keeps the box focusable but stops it toggling, announced with `aria-readonly` and
  enforced by cancelling the click. Astro renders on the server only, so there it renders the box's
  first state, without the mixed state.
  Supports `color` (`light` / `dark` / `neutral`), `size` (`sm` / `md` / `lg`), and a `label` prop
  overridable by the default slot.
- d1d1f65: feat(components): add FieldGroup component
  
  Add `IFieldGroup` (and its headless `IFieldGroupBase`), styled with the Styleframe `field-group`
  recipe. It joins bordered controls — inputs, buttons, selects, badges — placed as its **direct
  children** into a single visual unit, merging their border radii and collapsing the inner border at
  the seams. Supports `orientation` (`horizontal` / `vertical`) and a `block` mode that fills the
  container width.
- 49c624f: feat(components): add HamburgerMenu component
  
  Add `IHamburgerMenu` (and its headless `IHamburgerMenuBase`), an accessible animated three-line
  toggle button styled with the Styleframe `hamburger-menu` recipe. It follows the WAI-ARIA
  **Disclosure** pattern on a native `<button>`: a two-way `open` model drives `aria-expanded` and the
  recipe's `active` morph, while the consumer renders and links their own navigation region via
  `ariaControls`. Supports `color` (`light` / `dark` / `neutral`), `size` (`sm` / `md` / `lg`), and an
  `animation` axis (`close` / `arrow-up` / `arrow-down` / `arrow-left` / `arrow-right` / `minus` /
  `plus`) for the open-state shape. The icon-only control carries a defaulted `ariaLabel`
  (`"Toggle menu"`) so every instance has an accessible name out of the box.
- fbd79ca: feat(components): add Radio component
  
  Add `IRadioGroup` — a complete single-select control that renders one radio per `options` entry and
  owns the two-way `value` — composed from three headless parts (`IRadioGroupBase`, `IRadioBase`,
  `IRadioFieldBase`), styled with the Styleframe `radio-group` / `radio` / `radio-field` recipes.
  
  Each option renders a native `<input type="radio">` wrapped in its `<label>`, so role, `aria-checked`,
  keyboard roving, and mutual exclusivity (via a shared `name`) come from the platform. Supports the
  `color`, `size`, and `orientation` recipe axes plus a group-level `disabled` and `readonly` (the
  selection stays visible and focusable but can't be changed — surfaced as `aria-readonly` on the
  radiogroup and enforced per field). The headless parts are exported individually for advanced
  composition.
- 56f849b: feat(components): add Switch component
  
  Add `ISwitch` (and its headless parts `ISwitchBase`, `ISwitchControlBase`, `ISwitchLabelBase`), an
  accessible on/off toggle styled with the Styleframe `switch` / `switch-field` recipes. It follows the
  WAI-ARIA **Switch** pattern on a native `<input type="checkbox">`: a two-way `checked` model drives
  `aria-checked`, Space toggles natively, and Enter clicks the control to complete the switch keyboard
  map. The default slot (or `label` prop) supplies the accessible name, and the `.switch-label`
  addon collapses when empty. Supports `color` (`light` / `dark` / `neutral`) and `size`
  (`sm` / `md` / `lg`).
- 83acb6d: feat(components): render the Button as a link when it has an href
  
  `IButton` and `IButtonBase` take an `href`. With one, the Button renders a link (`<a href>`) that
  looks like the button, for navigation, so `Enter` follows it and `Space` doesn't. It keeps the
  button's classes, data attributes, parts, spinner and loading announcement, and emits `click` as
  the button does.
  
  A disabled or loading link has no `href`, so it can't be followed, even before the page runs its
  code. It keeps `role="link"` with `aria-disabled="true"`.
  
  A loading link, and a disabled one with `focusableWhenDisabled`, keep their focus with
  `tabindex="0"`, and a plain disabled link leaves the tab order, as a disabled button does. A link
  renders no `type`, `disabled` or `aria-pressed`. Without an `href`, the Button renders the same
  `<button>` as before.
- fae570f: feat(components): bring the Button to the Open Components standard
  
  `IButton` and `IButtonBase` take seven new props: `iconOnly`, `focusableWhenDisabled`,
  `loadingLabel`, `ariaPressed`, `ariaExpanded`, `ariaHaspopup` and `ariaControls`. They also take
  `leading` and `trailing` slots for icons, which are hidden from assistive technology. An icon-only
  button keeps its label in the page, visually hidden, so the label still names it. `IButtonBase`
  also takes the recipe's `variant`, `color` and `size`, which it shows as data attributes, and a
  `spinner` slot for your own spinner.
  
  A loading button now keeps its focus and its name. Once the page runs its code, it has
  `aria-disabled="true"` instead of `disabled`, blocks its own click and its form's submission, and
  announces `loadingLabel` in a polite live region, which the button adds to the page when it's
  focused or pressed, before its click. The server render stays natively disabled, and so does
  Astro, which runs no client code. `aria-busy` is gone, so move a selector on `[aria-busy]` to
  `[data-loading]`.
  
  The button shows its state in `data-variant`, `data-color`, `data-size`, `data-icon-only` and
  `data-loading`, and wraps its parts in `data-slot` elements, in a fixed order: leading, label,
  trailing and spinner. The spinner now comes from Styleframe's `spinner` and `spinnerCircle`
  recipes.
- 83acb6d: feat(components): update `@uxfront/unframework` to 0.6.1, so every component takes attributes
  
  Every component with one root element now passes an attribute, a DOM listener or a `ref` it
  doesn't declare to that element, on every framework: `<IButton label="Save" id="save" aria-describedby="hint" />`. The
  consumer's value wins over the root's own, and `class` and `style` merge as before. A `ref` holds
  the root element. Each framework takes them its own way:
  
  - **React, Solid, Qwik and Astro:** each component's props type takes its root element's
    attributes. On React, `className` and `style` come from those attributes now, so they keep
    working.
  - **Svelte:** each component takes a bindable `ref`, as `bind:ref`.
  - **Angular:** each component has two new inputs, `ufAttributes` and `ufListeners`, since an
    attribute written on the host stays on the host: `<uf-i-button label="Save" [ufAttributes]="{ id: 'save' }" />`.
  - **Vue:** attributes already fell through, so nothing changes.
  
  `IInputControlBase` renders one `<input>` for each type, with no one root, so this change doesn't
  reach it. No prop, model, event or slot is removed or renamed.
- 4ca2947: Build every component with Unframework, from its `.uf.tsx` source, in place of Inkline's compiler. Their Qwik API changes as listed below.
  
  **Breaking:**
  
  - **Props.** `IBadge`, `IBadgeBase`, `IButton`, `IButtonBase`, `ICheckbox`, `ICheckboxBase`, `ICheckboxControlBase`, `IFieldGroup`, `IFieldGroupBase`, `IHamburgerMenu`, `IHamburgerMenuBase`, `IInputBase`, `IInputPrefixBase`, `IInputSuffixBase`, `IInputTextareaBase`, `IRadioBase`, `IRadioGroup`, `IRadioGroupBase`, `ISwitch`, `ISwitchBase`, `ISwitchControlBase` and `ISwitchLabelBase` declare `class` and `style`, which fall through to the component's root element. Nothing to change.
  - **Attributes.** `IBadge`, `IBadgeBase`, `IButton`, `IButtonBase`, `ICheckbox`, `ICheckboxControlBase`, `IFieldGroup`, `IFieldGroupBase`, `IHamburgerMenu`, `IHamburgerMenuBase`, `IInput`, `IInputBase`, `IInputTextareaBase`, `IRadioBase`, `IRadioFieldBase`, `IRadioGroup`, `IRadioGroupBase`, `ISwitch` and `ISwitchControlBase` no longer take every attribute and listener of their root element: they take their own props, plus `class` and `style`, which fall through to the root. The props and events under **New** cover an accessible name, a description, an `id` on a button and the native events a button and a field need. Any other attribute or listener, like a `data-*` attribute, another `aria-*` attribute or `onKeyDown$`, is dropped: wrap the component in an element that carries it.
  - **Attributes.** `IInputControlBase` no longer takes `class` or `style`, since it renders one of several inputs, depending on `type`, and has no root element to pass them to. A class or a style no longer reaches the native input: style it through `IInput`, or wrap it in an element that carries the class.
  - **Events.** On `ICheckbox`, `ICheckboxControlBase`, `ISwitch` and `ISwitchControlBase`, `onUpdateChecked$` is now `onCheckedChange$`. Rename the callback.
  - **Events.** On `IHamburgerMenu` and `IHamburgerMenuBase`, `onUpdateOpen$` is now `onOpenChange$`. Rename the callback.
  - **Props.** `IInput` declares `class`, `prefix$`, `style` and `suffix$`. Its named slots are now the render props `prefix$` and `suffix$`. Pass `prefix$` and `suffix$` where you projected `<div q:slot="prefix">` content.
  - **Events.** On `IInput`, `IInputControlBase`, `IInputTextareaBase` and `IRadioGroup`, `onUpdateValue$` is now `onValueChange$`. Rename the callback.
  - **Props.** `IRadioFieldBase` loses `checked`, which the `selected` model replaces (below), and declares `class` and `style`. Bind the group's selected value to every radio's `selected` model instead of passing each its `checked` state.
  - **Models.** `IRadioFieldBase` gains the `selected` model, which holds the value of the radio that's checked, so the radios of a group bind one value, as native radios do. It starts `undefined`, as `IRadioGroup`'s `value` does, so no radio is checked until the model holds a value, and a radio with no `value` starts unchecked. Both models are typed `string | undefined`, so the state you bind to either one takes `undefined` too.
  - **Events.** On `IRadioFieldBase`, `onChange$` is now `onSelectedChange$`. Rename the callback.
  - **Peer dependency.** `@qwik.dev/core` moves from `>=2.0.0-beta.0` to exactly `2.0.0-rc.5`, the version Unframework generates the components for. Install that version.
  - **Subpaths.** The `./stories` entry is gone, with the Storybooks that read it. Nothing replaces it: the components' examples live in the repository.
  - **Input types.** `IInput` and `IInputControlBase` take a `type` of `text`, `email`, `password`, `search`, `tel` or `url`, and `IInput` takes `textarea` too, since the bound value needs the input's type before it renders. A `number` input binds a number, not the string the `value` model holds. Use your own input for the other types.
  - **Class names.** The headless parts' roots no longer carry their recipe's name as a class, like `button` on `IButtonBase`, since the styled components pass it with the recipe's other classes. Add the class yourself where you style a headless part by it.
  - **Events.** On `IButton` and `IButtonBase`, `onClick$` now listens to the component's `click` event, and on `IInputControlBase` and `IInputTextareaBase`, `onFocus$` and `onBlur$` listen to its `focus` and `blur` events. These carry no event object, where the listeners used to get the native event, so a handler can no longer call `preventDefault()` on a submit, stop the event or read its modifier keys. To reach the native event, listen with `onClick$` on a wrapping element, where the click still bubbles, and with `onFocusIn$` and `onFocusOut$` for the focus.
  
  **New:**
  
  - **Props.** `IButton` and `IButtonBase` take `id`, `ariaLabel` and `ariaDescribedby`, which set the native button's `id`, `aria-label` and `aria-describedby`. An icon-only button takes its accessible name from `ariaLabel`.
  - **Props.** `IInput`, `IInputControlBase` and `IInputTextareaBase` take `required`, `autocomplete`, `ariaLabel` and `ariaDescribedby`, which set the native control's attributes of those names.
  - **Props.** `autocomplete` takes one autofill token, like `email` or `current-password`, from the set that every framework's types accept. That set leaves out `nickname`, `organization-title`, `cc-additional-name`, `language`, `bday`, `sex`, `url`, `photo` and `impp`, and every compound value: a `section-*` name, a `shipping` or `billing` group, a `home`, `work`, `mobile`, `fax` or `pager` contact type, and the `webauthn` hint. Use your own input where a field needs one of those.
  - **Props.** `ICheckbox`, `ICheckboxControlBase`, `ISwitch` and `ISwitchControlBase` take `ariaLabel` and `ariaDescribedby`, which set the native control's `aria-label` and `aria-describedby`.
  - **Props.** `IRadioGroup` and `IRadioGroupBase` take `ariaDescribedby`, which sets the radiogroup's `aria-describedby`.
  - **Events.** `IButton` and `IButtonBase` emit `click` as the native button is clicked, which you listen to with `onClick$`. It carries no event object.
  - **Events.** `IInput`, `IInputControlBase` and `IInputTextareaBase` emit `focus` and `blur` as the native control gains and loses focus, which you listen to with `onFocus$` and `onBlur$`. They carry no event object.
  - **Attributes.** `IHamburgerMenu` and `IHamburgerMenuBase` no longer render an empty `aria-controls=""` when `ariaControls` isn't set, since an empty reference names no element.

### Patch Changes

- 723451c: Ship the icon-only Button's styles once. The Button's stylesheet repeated the theme's rules for a square icon-only button and its hidden label, so each rule shipped twice. Now only the theme's rules ship, and an icon-only button looks the same at every size, with its label as its accessible name.
- b949663: The package now declares the MIT licence in its `package.json`, so npm and licence checkers can read it.
- ecffb73: Link each package to its source in `uxfront-com/inkline`, so npm shows the repository and can attach a provenance attestation to every release.
- 5002f5e: fix(components): update `@styleframe/theme` to 3.11.0 for the Open Components Button
  
  The Button now meets the Open Components Button rules for contrast, target size, resizing, stable
  size, state selectors, hover, forced colours, more contrast and reduced motion. Its `link` variant
  is underlined at rest, its labels wrap instead of overflowing, and a loading button shows only its
  spinner, in the label's colour, over the hidden label.
  
  The theme also restyles the Input, Checkbox, Radio and Switch, so their borders, rings and tracks
  keep 3:1 against the page, and a placeholder, prefix or suffix takes the field's text colour at
  75%. The props and the class names stay the same.
