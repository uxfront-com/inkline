# @inkline/angular

## 0.4.0

### Minor Changes

- c4c8133: Add `IDropdownMenu`, from `./styled`, with its six parts `IDropdownMenuItem`, `IDropdownMenuCheckboxItem`, `IDropdownMenuRadioGroup`, `IDropdownMenuRadioItem`, `IDropdownMenuGroup` and `IDropdownMenuSeparator`, which `npx inkline add dropdown-menu` copies into your project together, and their bases, like `IDropdownMenuBase`, from `.`, as the Open Components Dropdown Menu does. Render the menu right after a Button whose `popovertarget` is its `id`, with `ariaHaspopup="menu"`: it opens in the top layer below the trigger's start edge, or on the side `placement` names, flips when there's no room and scrolls its items on a small screen. Its keys are the standard menu's: the arrows, `Home`, `End` and typing move between items, `Enter` runs one, `Space` checks a checkbox or radio item and keeps the menu open, and `Escape`, `Tab` or a press outside closes it, with focus back on the trigger when an item ran. Bind `open`, and listen to `close` for its reason, one of `escape`, `outside`, `select`, `tab`, `trigger` or `closed`; an item fires `select`, a checkbox item binds `checked` and a radio group binds `value`. An item takes `disabled`, which keeps it focusable, `destructive` and a `shortcut` to show. On Astro the menu opens and closes with no script, and focus can't move into it. In `@inkline/theme`, the dropdown recipes are renamed for the component: `useDropdownRecipe()`, `useDropdownItemRecipe()`, `useDropdownLabelRecipe()`, `useDropdownSeparatorRecipe()` and `useDropdownArrowRecipe()` are now `useDropdownMenuRecipe()`, `useDropdownMenuItemRecipe()`, `useDropdownMenuLabelRecipe()`, `useDropdownMenuSeparatorRecipe()` and `useDropdownMenuArrowRecipe()`, with the classes `dropdown-menu`, `dropdown-menu-item` and so on, and the Field Group no longer joins a `.dropdown` with the controls beside it. **Breaking:** if you styled your own menu with the `useDropdown…Recipe()` functions or the `dropdown` classes, use the `useDropdownMenu…Recipe()` names and the `dropdown-menu` classes.
- d694956: Add `ITagGroup`, from `./styled`, which `npx inkline add tag-group` copies into your project, and `ITagGroupBase`, from `.`, as the Open Components Tag Group does. It's a named list of Tags: give it `tags`, each with a `value` and a `label`, and name it with `label` or with `ariaLabelledby`, the id of a visible heading. It wraps onto as many rows as it needs, in the Tag's five sizes, `md` by default, and keeps rows far enough apart that no tag's hit area covers another, further on a touch screen. With `removable`, each tag's remove button fires `remove` with its entry, and the group keeps the tag until you drop it from `tags`. Then focus moves to the next tag's remove button, the element whose id you give `fallbackFocus`, the previous tag's, or the empty state, and the page's live region says "Bug removed". `removeLabel` and `removedLabel` are templates, `"Remove {label}"` and `"{label} removed"` by default, and `emptyLabel` is what it says with no tags, `"No tags"` by default. The `tag`, `leading` and `empty` slots fill each tag's label and icon and the empty state, and `ITagGroupBase` takes an `item` slot that replaces each whole tag. On Astro the group renders in full, and its remove buttons do nothing without a script of your own. `useTagGroupRecipe` in `@inkline/theme` styles it through the standard's five `--tag-group--…` tokens, which one class of yours can set.
- eba5519: Add `ITag`, from `./styled`, which `npx inkline add tag` copies into your project, and `ITagBase`, from `.`, as the Open Components Tag does. It's a label for what something is about, set by `label` or the default slot, in five sizes from `xs` to `xl`, `md` by default, with an optional `leading` icon. Give it an `href` and its label is a link. Make it `removable` and it gets a remove button named "Remove" and the label, or the whole name you give `removeLabel`, which fires `remove` and leaves taking the tag away to you. `disabled` drops the remove button and turns the link off, and `readonly` drops the remove button and keeps the link. On Astro the remove button renders and does nothing without a script of your own. `useTagRecipe` in `@inkline/theme` styles it through the standard's eleven `--tag--…` tokens, which one class of yours can set.
- ae54276: Add `IToaster`, from `./styled`, and `IToasterBase`, from `.`, with the `toast()` function, which shows a short message like "Changes saved", as the Open Components Toast does. Put one Toaster last in your app's layout, then call `toast(message, { type, id, action })` from anywhere: it returns `{ id, dismiss }`, and `toast`, `ToastOptions`, `ToastType`, `ToastAction` and `ToastHandle` come from the package's root. A toast is announced politely without moving focus, stays at least 6 seconds and longer for longer text, pauses while people point at it, focus it or leave the page, and, with an action or as a `warning` or an `error`, stays until people close it. At most three show, newest first, and `F8` moves focus to the newest. While a modal dialog is open, the stack and its live region move inside it. The Toaster takes `label`, `hotkey`, `max`, `duration`, `closeLabel`, `typeLabels` and `actionHint`, a string with `{action}` in it. On a server, `toast()` stores nothing, so one request's toast never reaches another's page. On Astro, which runs no code in the page, `IToaster` renders the empty, closed stack and the package has no `toast()`: copy the Toaster for React and render it with `client:load`. The page's live region, which a loading Button and a Textarea's count also use, now keeps each message as a node of its own for 5 seconds, so two messages in a row are both heard, and waits 100 ms before it speaks into a region it has just added or moved. In `@inkline/theme`, `useToasterRecipe()` is new, for the stack, and `useToastRecipe()` now styles each toast in a Toaster by its `data-type`, with no `variant`, `size` or `orientation` axis; `useToastIconRecipe()`, `useToastContentRecipe()`, `useToastTitleRecipe()`, `useToastDescriptionRecipe()`, `useToastProgressRecipe()`, `useToastDismissRecipe()` and `toastAccentColorVariants` are gone. **Breaking:** if you styled your own toast markup with the removed recipes or with `useToastRecipe()`'s `variant`, `size` or `orientation`, render an `IToaster` and call `toast()` instead, or keep a copy of the 0.3.0 recipes in your project.

## 0.3.0

### Minor Changes

- 80c095a: Export every slot directive, so a standalone component can import the one its template uses. Before, the package exported only the components, so `<ng-template ufIButtonLeading>` had no directive to import. The base components' directives come from `@inkline/angular`: `IButtonBaseLeading`, `IButtonBaseSpinner`, `IButtonBaseTrailing`, `ICheckboxGroupBaseOptions` and `IFieldBaseDefault`. The styled components' come from `@inkline/angular/styled`: `IButtonLeading`, `IButtonTrailing`, `IFieldDefault`, `IInputActions`, `IInputLeading` and `IInputTrailing`.
- 80c095a: feat(components): ship the base components from the root, with types and a server render
  
  Each package's root entry, `.`, now holds the base components, like `IButtonBase`, and imports no
  stylesheet and no Styleframe. The styled components, like `IButton`, move to `./styled`, and
  `./css` stays their stylesheet. Angular and Qwik now ship a `./css` too.
  
  - Every package ships type declarations for `.` and `./styled`, inside the package. Before, only
    Astro's resolved in a project that installs it.
  - Svelte and Solid ship a server build of each entry, and `exports` picks it under the same
    conditions as the framework's own runtime. So a base or styled component renders on a server,
    where Svelte threw `effect_orphan` and Solid threw "Client-only API called on the server side".
    The Svelte build is compiled with Svelte 5.59.
  - `@styleframe/runtime` stays a dependency, for `./styled`, and no build inlines it.
  - `@inkline/angular` lists `@angular/common` 22 as a peer dependency, since the components import
    it.
  
  ## Migration
  
  **Breaking:** `./headless` is gone, and `.` no longer exports the styled components.
  
  - `import { IButtonBase } from "@inkline/<framework>/headless"` becomes
    `import { IButtonBase } from "@inkline/<framework>"`.
  - `import { IButton } from "@inkline/<framework>"` becomes
    `import { IButton } from "@inkline/<framework>/styled"`.
- 337faea: Add `ICard`, from `./styled`, which `npx inkline add card` copies into your project, and `ICardBase`, from `.`, as the Open Components Card does. It groups what people need to know about one thing under a heading, set by `heading` or, for your router's link, the `headingContent` slot, at the `headingLevel` you pick, `3` by default. The `eyebrow`, `media`, default, `actions` and `footer` slots are optional, and only those you give render. `element` renders an `article`, the default, a `section` or a `div`, and in a list you put each card in an `<li>` of your own. Give it an `href`, and pressing anywhere on the card follows its link while the Buttons in `actions` still do their own job. It needs no script, so it works the same on Astro. `useCardRecipe` in `@inkline/theme` now also styles the parts the Card renders, by their `data-slot`, and nobody's card changes unless it already has children with those `data-slot` values.
- 51afb47: Add `IDialog`, from `./styled`, and `IDialogBase`, from `.`, which take people's full attention for one task, as the Open Components Dialog does. It's a native `<dialog>` with a fixed order of parts: `title`, the close button and `description`, then the default slot and the `actions` slot. `id` and `title` are required. It opens while `open` is `true`, moves focus inside, keeps the page behind it inert and still, and gives focus back when it closes. It never closes on its own: `close` fires with a reason, `escape`, `close-button`, `backdrop`, `action` or `closed`, and the value of the `<form method="dialog">` button that answered it, and you set `open` to `false`. `role="alertdialog"` is for a confirmation that needs an answer, so it has no close button and ignores a press on the backdrop. `size` is `sm`, `md` or `lg`. On Angular, the event is `ufClose`, and you bind the title as `[title]`. On Astro, which runs no client code, it renders closed, and a script of your own opens it. A Button that starts loading and a Textarea's character count are now announced inside an open dialog, where screen readers heard nothing before. In `@inkline/theme`, the Modal recipes are now the Dialog recipes, made for a native `<dialog>`: `useModalRecipe()` is `useDialogRecipe()`, `useModalHeaderRecipe()` is `useDialogHeaderRecipe()`, `useModalBodyRecipe()` is `useDialogBodyRecipe()` and `useModalFooterRecipe()` is `useDialogFooterRecipe()`, and their classes start with `dialog` in place of `modal`. `useModalOverlayRecipe()` is gone, since `useDialogRecipe()` styles the dialog's own `::backdrop`.
- 5124e95: feat(components): add the Field, and `required` on the Switch
  
  `IField`, from `./styled`, and `IFieldBase`, from `.`, give one form control its label, its hint and its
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
- 81174b7: Add `IPopover`, from `./styled`, and `IPopoverBase`, from `.`, which open a small panel of controls beside the button that opens it, as the Open Components Popover does, while the page around it stays in use. A button opens it through `popovertarget`, which takes the Popover's required `id`, so it opens and closes before any script loads, and on Astro, which runs no client code. Its required `title` names it, `placement` is `top`, `bottom`, `start` or `end`, `arrow={false}` takes the arrow off and `closeLabel` names its close button. It moves focus in as it opens and gives it back to the button, flips and scrolls when there's no room, and closes on `Escape`, one layer at a time inside a dialog. `open` is a model, and `close` fires with the reason: `escape`, `outside`, `close-button`, `trigger` or `closed`. `IButton` and `IButtonBase` take `popovertarget` and `popovertargetaction`, which a link leaves out. In `@inkline/theme`, `usePopoverRecipe()` sets a new `popover.width` variable, `15rem`, on an element with the `popover` attribute, which was as wide as its content until now, so set the variable to change it. `usePopoverArrowRecipe()` puts the arrow on the edge that faces the trigger when a script sets `data-side` on the popover. `usePopoverHeaderRecipe()` lays out a title with `data-slot="title"`, and no longer draws a line above the header of a popover in the dark theme.
- 80c095a: Add each styled component as a registry item, in shadcn's format, so you can install its code into your project and change it. Each package now ships the items and exports them as `./registry/*`: with `@inkline/vue` installed, `npx shadcn@4 add ./node_modules/@inkline/vue/dist/registry/button.json` writes the styled Button, the Spinner it shows and their recipe files to `src/inkline/`. The base components still come from the package, and your project needs Styleframe set up.
- ef7c8bc: feat(components): add the Spinner, and render it in the Button's loading state
  
  `ISpinner`, from `./styled`, and `ISpinnerBase`, from `.`, render the Open Components Spinner: an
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
- 6aad1bb: Add `ITooltip`, from `./styled`, and `ITooltipBase`, from `.`, which show a short text beside a control when it has focus or the pointer rests on it, as the Open Components Tooltip does. The Tooltip renders next to its trigger and finds it by the `id` in its required `trigger` prop, so there's no wrapper around your control. It adds its own `id` to the trigger's `aria-describedby`, or stays hidden from screen readers with `type="label"`, when it only repeats the control's name. `label` is its text, `placement` is `top`, `bottom`, `start` or `end`, `delay` is how long the pointer rests before it opens, 500ms by default, and `arrow={false}` takes the arrow off. It opens in the top layer, flips when there's no room, closes on `Escape` and never opens on a tap. Every package but `@inkline/astro` now depends on `@floating-ui/dom`, which places it. On Astro, which runs no client code, the Tooltip renders closed and never opens. In `@inkline/theme`, `useTooltipRecipe()` also hides a tooltip with `data-state="closed"` before it has its `popover` attribute. With reduced motion, a top-layer tooltip now fades in, where it used to show at once. `useTooltipArrowRecipe()` puts the arrow on the edge that faces the trigger when a script sets `data-side` on the tooltip.

### Patch Changes

- 522d16b: fix(angular): keep the development warnings for an app's development build
  
  The components' development warnings, like the one for an `ISwitch` with no accessible name, now show in an Angular app's development build, as they do in the other client frameworks. The package's own build used to drop them. A production build still has none of that code.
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
- 4ca2947: Build every component with Unframework, from its `.uf.tsx` source, in place of Inkline's compiler. Their Angular API changes as listed below.
  
  **Breaking:**
  
  - **Selectors.** Every selector takes Unframework's `uf-` prefix: `ink-badge` is now `uf-i-badge`, `ink-badge-base` is now `uf-i-badge-base`, `ink-button` is now `uf-i-button`, `ink-button-base` is now `uf-i-button-base`, `ink-checkbox` is now `uf-i-checkbox`, `ink-checkbox-base` is now `uf-i-checkbox-base`, `ink-checkbox-control-base` is now `uf-i-checkbox-control-base`, `ink-field-group` is now `uf-i-field-group`, `ink-field-group-base` is now `uf-i-field-group-base`, `ink-hamburger-menu` is now `uf-i-hamburger-menu`, `ink-hamburger-menu-base` is now `uf-i-hamburger-menu-base`, `ink-input` is now `uf-i-input`, `ink-input-base` is now `uf-i-input-base`, `ink-input-control-base` is now `uf-i-input-control-base`, `ink-input-prefix-base` is now `uf-i-input-prefix-base`, `ink-input-suffix-base` is now `uf-i-input-suffix-base`, `ink-input-textarea-base` is now `uf-i-input-textarea-base`, `ink-radio-base` is now `uf-i-radio-base`, `ink-radio-field-base` is now `uf-i-radio-field-base`, `ink-radio-group` is now `uf-i-radio-group`, `ink-radio-group-base` is now `uf-i-radio-group-base`, `ink-switch` is now `uf-i-switch`, `ink-switch-base` is now `uf-i-switch-base`, `ink-switch-control-base` is now `uf-i-switch-control-base`, `ink-switch-label-base` is now `uf-i-switch-label-base`. Rename the elements in your templates.
  - **Props.** `IBadge`, `IBadgeBase`, `IButton`, `IButtonBase`, `ICheckbox`, `ICheckboxBase`, `ICheckboxControlBase`, `IFieldGroup`, `IFieldGroupBase`, `IHamburgerMenu`, `IHamburgerMenuBase`, `IInput`, `IInputBase`, `IInputPrefixBase`, `IInputSuffixBase`, `IInputTextareaBase`, `IRadioBase`, `IRadioGroup`, `IRadioGroupBase`, `ISwitch`, `ISwitchBase`, `ISwitchControlBase` and `ISwitchLabelBase` take `class` and `style` in place of `klass`. Bind `class` where you bound `klass`.
  - **Props.** `IInputControlBase` no longer takes `klass`, since it renders one of several inputs, depending on `type`. A `class` or `style` on `<uf-i-input-control-base>` stays on that host element, which renders no box of its own (`display: contents`), so it no longer reaches the native input. Style the input through `IInput`, or through the component around it.
  - **Props.** `IRadioFieldBase` takes `class` and `style` in place of `klass`, and loses its `checked` input, which the `selected` model replaces (below). Bind `class` where you bound `klass`.
  - **Models.** `IRadioFieldBase` gains the `selected` model, which holds the value of the radio that's checked, so the radios of a group bind one value, as native radios do. It starts `undefined`, as `IRadioGroup`'s `value` does, so no radio is checked until the model holds a value, and a radio with no `value` starts unchecked. Both models are typed `string | undefined`, so the state you bind to either one takes `undefined` too.
  - **Events.** `IRadioFieldBase` no longer emits `change`: listen to the `selected` model's update instead.
  - **Peer dependency.** `@angular/core` moves from `>=17.3.0` to `^22`. Upgrade to Angular 22.
  - **Subpaths.** The `./stories` entry is gone, with the Storybooks that read it. Nothing replaces it: the components' examples live in the repository.
  - **Input types.** `IInput` and `IInputControlBase` take a `type` of `text`, `email`, `password`, `search`, `tel` or `url`, and `IInput` takes `textarea` too, since the bound value needs the input's type before it renders. A `number` input binds a number, not the string the `value` model holds. Use your own input for the other types.
  - **Class names.** The headless parts' roots no longer carry their recipe's name as a class, like `button` on `IButtonBase`, since the styled components pass it with the recipe's other classes. Add the class yourself where you style a headless part by it.
  
  **New:**
  
  - **Props.** `IButton` and `IButtonBase` take `id`, `ariaLabel` and `ariaDescribedby`, which set the native button's `id`, `aria-label` and `aria-describedby`. An icon-only button takes its accessible name from `ariaLabel`.
  - **Props.** `IInput`, `IInputControlBase` and `IInputTextareaBase` take `required`, `autocomplete`, `ariaLabel` and `ariaDescribedby`, which set the native control's attributes of those names.
  - **Props.** `autocomplete` takes one autofill token, like `email` or `current-password`, from the set that every framework's types accept. That set leaves out `nickname`, `organization-title`, `cc-additional-name`, `language`, `bday`, `sex`, `url`, `photo` and `impp`, and every compound value: a `section-*` name, a `shipping` or `billing` group, a `home`, `work`, `mobile`, `fax` or `pager` contact type, and the `webauthn` hint. Use your own input where a field needs one of those.
  - **Props.** `ICheckbox`, `ICheckboxControlBase`, `ISwitch` and `ISwitchControlBase` take `ariaLabel` and `ariaDescribedby`, which set the native control's `aria-label` and `aria-describedby`.
  - **Props.** `IRadioGroup` and `IRadioGroupBase` take `ariaDescribedby`, which sets the radiogroup's `aria-describedby`.
  - **Props.** A static `id`, like `<uf-i-button-base id="save">`, stays on the component's host element as well as reaching the native element, so two elements share it. Bind it instead, as `[id]="'save'"`, and only the native element takes it.
  - **Events.** `IButton` and `IButtonBase` emit `click` as the native button is clicked, which you listen to with `(ufClick)`. `(ufClick)` carries no event object: to read the native event, bind `(click)` on the host instead, where the click still bubbles.
  - **Events.** `IInput`, `IInputControlBase` and `IInputTextareaBase` emit `focus` and `blur` as the native control gains and loses focus, which you listen to with `(ufFocus)` and `(ufBlur)`. They carry no event object: for the native event, bind `(focusin)` and `(focusout)` on the host instead.
  - **Events.** A `(click)` on the host hears the native click as it bubbles out of the button, so a template that binds both `(click)` and `(ufClick)` runs its handler twice. Bind one of them.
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
