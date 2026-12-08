---
title: Button
description: Install Inkline's Button in your framework, with live examples, its accessibility, how to customize it and its API reference.
navigation:
  title: Styled
---

Buttons let people act on what's in front of them, whether that's saving a
form, sending a message or opening a dialog. Inkline's Button, `IButton`, renders
a native `<button>`, or a link when it takes you somewhere. It keeps its focus
while it's loading, and tells screen readers when it's busy. It's written once
and compiled to all seven frameworks, with the same props in each.

The rules behind it, like when to disable a button or how to name an icon-only
one, live in the [Open Components Button](https://opencomponents.dev/docs/components/button)
standard. This page covers `IButton`, the styled Button you use as it comes: how
to install it, use it in your framework, keep it accessible and change its look.
Two more pages cover the layers it's made of, the
[headless Button](/docs/components/button/headless) and the
[Button recipe](/docs/components/button/recipe).

You can try it out first. The controls under the button change its props:

::inkline-example{example="button/ButtonPlayground" title="Button playground" controls :height="896"}
::

On Astro, the playground shows the React Button, since Astro's static build
renders an example with its first props only. The other examples on this page
show your framework's Button.

## At a glance

| Aspect    | Button                                                                                                    |
| --------- | --------------------------------------------------------------------------------------------------------- |
| Component | `IButton`, from `@inkline/<framework>`                                                                    |
| Element   | `<button type="button">`, or `<a href>` when it has an `href`                                             |
| Keyboard  | `Enter` and `Space` activate it, and a link follows on `Enter` only                                       |
| Variants  | `solid`, the default, `outline`, `soft`, `subtle`, `ghost` and `link`                                     |
| Colors    | `neutral`, the default, `primary`, `secondary`, `success`, `info`, `warning`, `error`, `light` and `dark` |
| Sizes     | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                              |
| States    | Disabled, disabled but focusable, loading, pressed and expanded                                           |
| Slots     | `default`, `leading` and `trailing`                                                                       |
| Events    | `click`                                                                                                   |
| Headless  | [`IButtonBase`](/docs/components/button/headless), from `@inkline/<framework>/headless`                   |
| Recipe    | [`useButtonRecipe()`](/docs/components/button/recipe), from `@inkline/theme`                              |
| Standard  | [Open Components Button](https://opencomponents.dev/docs/components/button)                               |

## Three ways to use it

The Button is two things: its behavior and its look. Inkline ships each one
apart from the other, and `IButton` puts the two together:

| Layer                                        | You import                                         | You get                                                                        | You bring                   |
| -------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------- |
| Styled, on this page                         | `IButton` from `@inkline/<framework>`              | The behavior and the look                                                      | Your label and your props   |
| [Headless](/docs/components/button/headless) | `IButtonBase` from `@inkline/<framework>/headless` | The behavior: the native element, its states, its ARIA and its loading message | All of the CSS              |
| [Recipe](/docs/components/button/recipe)     | `useButtonRecipe()` from `@inkline/theme`          | The look: the classes of every color, variant and size, with each state styled | The markup and the behavior |

We recommend the styled Button, and the other two for these cases:

- **Headless** is for a design that shares nothing with Inkline's default look.
  For other colors, spacing or radii, keep `IButton` and change the tokens, as
  [Theming](/docs/getting-started/theming) shows.
- **The recipe** is for markup that isn't an Inkline component, like a button a
  server template renders.

The rest of this page is about the styled Button.

## Install

Let's start with the package. Inkline ships one package per framework, and you
install the one your app uses:

::framework-switcher
#react

```bash
npm install @inkline/react
```

#vue

```bash
npm install @inkline/vue
```

#svelte

```bash
npm install @inkline/svelte
```

#solid

```bash
npm install @inkline/solid
```

#angular

```bash
npm install @inkline/angular
```

#qwik

```bash
npm install @inkline/qwik
```

#astro

```bash
npm install @inkline/astro
```

::

The Button takes its look from Inkline's styles, which you load once for your
whole app. [Installation](/docs/getting-started/installation#load-the-styles)
shows how for your framework, along with the peer dependency its package expects.

## Usage

Now let's put a button on the page. Import `IButton` from your framework's
package and give it a `label`, which names the button:

::framework-switcher
#react

```tsx
import { IButton } from "@inkline/react";

export function Actions() {
	return <IButton label="Save" color="primary" />;
}
```

#vue

```vue
<script setup lang="ts">
import { IButton } from "@inkline/vue";
</script>

<template>
	<IButton label="Save" color="primary" />
</template>
```

#svelte

```svelte
<script lang="ts">
  import { IButton } from "@inkline/svelte";
</script>

<IButton label="Save" color="primary" />
```

#solid

```tsx
import { IButton } from "@inkline/solid";

export function Actions() {
	return <IButton label="Save" color="primary" />;
}
```

#angular

In Angular, the Button's selector is `uf-i-button`:

```ts
import { Component } from "@angular/core";
import { IButton } from "@inkline/angular";

@Component({
	selector: "app-actions",
	imports: [IButton],
	template: `<uf-i-button label="Save" color="primary" />`,
})
export class Actions {}
```

#qwik

```tsx
import { IButton } from "@inkline/qwik";
import { component$ } from "@qwik.dev/core";

export const Actions = component$(() => <IButton label="Save" color="primary" />);
```

#astro

```astro
---
import { IButton } from "@inkline/astro";
---

<IButton label="Save" color="primary" />
```

::

When the label needs markup, pass it in the default slot in place of `label`,
as [Your first component](/docs/getting-started/first-component#use-the-content-slot-instead-of-label)
shows.

### Run code on a click

The Button fires `click` when it's pressed. It doesn't fire while the button is
disabled or loading. Listen to it the way your framework listens to an event:

::framework-switcher
#react

```tsx
<IButton label="Save" color="primary" onClick={() => save()} />
```

#vue

```vue
<IButton label="Save" color="primary" @click="save()" />
```

#svelte

```svelte
<IButton label="Save" color="primary" onclick={() => save()} />
```

#solid

```tsx
<IButton label="Save" color="primary" onClick={() => save()} />
```

#angular

```html
<uf-i-button label="Save" color="primary" (ufClick)="save()" />
```

#qwik

```tsx
<IButton label="Save" color="primary" onClick$={() => save()} />
```

#astro

Astro renders the Button on the server, so the component has no `click` to
listen to. Give it an `id` and listen on the native button from a script:

```astro
<IButton id="save" label="Save" color="primary" />

<script>
	document.querySelector("#save")?.addEventListener("click", () => save());
</script>
```

::

## Examples

Next, let's look at what the Button can do. Each example below is the real
Button, rendered by Inkline's preview. [Customization](#customization) shows how
to change what you see here.

### Variants

`variant` sets how much attention a button asks for, from `solid`, the default,
down to `link`. There are six:

::inkline-example{example="button/ButtonVariants" title="Button variants"}
::

| Variant   | How it looks                                        | When to use it                                                           |
| --------- | --------------------------------------------------- | ------------------------------------------------------------------------ |
| `solid`   | A filled background with a contrasting label.       | The main action in a view.                                               |
| `outline` | A colored border and label, with no fill.           | Actions that sit beside the main one.                                    |
| `soft`    | A tinted background with a colored label.           | Quieter actions, and controls in a group.                                |
| `subtle`  | Like `soft`, with a border in the same color.       | A `soft` button that needs a clearer edge.                               |
| `ghost`   | A colored label alone, which shows a tint on hover. | Toolbars and icon buttons, where the button stays quiet until it's used. |
| `link`    | An underlined label, with no background or border.  | An action that sits in text, or reads like a link.                       |

`ghost` and `link` both rest with no background. On hover, `ghost` shows a tint
and `link` thickens its underline.

### Colors

`color` says what an action means, and not which hue it has. `primary` is your
main action, and `error` is one that deletes something. `neutral` is the
default. Here are all nine colors in each variant:

::inkline-example{example="button/ButtonColors" title="Button colors" :height="327"}
::

Each color reads a token, which [Theming](/docs/getting-started/theming) shows
you how to change. Here's the background each one gives a `solid` button:

| Color       | Solid background                                  | Use it for                                         |
| ----------- | ------------------------------------------------- | -------------------------------------------------- |
| `primary`   | `@color.primary`                                  | The main action in a view.                         |
| `secondary` | `@color.secondary`                                | Actions that sit beside the main one.              |
| `success`   | `@color.success`                                  | Confirming or finishing something.                 |
| `info`      | `@color.info`                                     | Help and information.                              |
| `warning`   | `@color.warning`                                  | An action to take with care.                       |
| `error`     | `@color.error`                                    | Deleting or destroying something.                  |
| `light`     | `@color.white`                                    | A button on a dark surface, in either color mode.  |
| `dark`      | `@color.gray-900`                                 | A button on a light surface, in either color mode. |
| `neutral`   | `@color.white`, or `@color.gray-900` in dark mode | Everyday actions, following the color mode.        |

Each of the nine colors has its own look in each of the six variants, with its
own hover, pressed and dark-mode colors. All 54 pairs follow the same rules.

### Sizes

`size` sets how big the button is, from `xs` to `xl`, and `md` is the default.
Here's each size with a label, and then as an icon-only button:

::inkline-example{example="button/ButtonSizes" title="Button sizes" :height="157"}
::

| Size | Font size       | Border radius       | Smallest size | Icon size  |
| ---- | --------------- | ------------------- | ------------- | ---------- |
| `xs` | `@font-size.xs` | `@border-radius.md` | `1.5rem`      | `0.875rem` |
| `sm` | `@font-size.sm` | `@border-radius.md` | `2rem`        | `1rem`     |
| `md` | `@font-size.sm` | `@border-radius.md` | `2.25rem`     | `1rem`     |
| `lg` | `@font-size.md` | `@border-radius.md` | `2.5rem`      | `1.25rem`  |
| `xl` | `@font-size.lg` | `@border-radius.lg` | `3rem`        | `1.25rem`  |

The smallest size is the least height and width a button takes. It and the icon
size are steps of the `spacing` token, shown here at its default of `1rem`. We
recommend one or two sizes in one place, since more make the area look busy.

### Icons

Put an icon in the `leading` slot to back up the label, or in the `trailing`
slot to hint at what comes next, like an arrow that moves you on. Both slots are
hidden from screen readers, since the label already names the button:

::inkline-example{example="button/ButtonIcon" title="Buttons with icons"}
::

Each framework fills a slot in its own way. Here's a leading icon, where
`PlusIcon` stands for an icon component of your own:

::framework-switcher
#react

```tsx
<IButton label="New project" color="primary" leading={<PlusIcon />} />
```

#vue

```vue
<IButton label="New project" color="primary">
	<template #leading><PlusIcon /></template>
</IButton>
```

#svelte

```svelte
<IButton label="New project" color="primary">
	{#snippet leading()}<PlusIcon />{/snippet}
</IButton>
```

#solid

```tsx
<IButton label="New project" color="primary" leading={<PlusIcon />} />
```

#angular

The icon slots aren't available in Angular yet. `@inkline/angular` doesn't
export the directives that fill them, so `uf-i-button` shows its label alone for
now:

```html
<uf-i-button label="New project" color="primary" />
```

#qwik

```tsx
<IButton label="New project" color="primary" leading$={() => <PlusIcon />} />
```

#astro

```astro
<IButton label="New project" color="primary">
	<PlusIcon slot="leading" />
</IButton>
```

::

The `trailing` slot works the same way, under its own name.

An `iconOnly` button shows only its leading icon. Give it a `label` anyway. The
label is visually hidden and still names the button, so a screen reader says
"Delete" for the bin above. Here's one at every size, in four variants:

::inkline-example{example="button/ButtonIconOnly" title="Icon-only buttons" :height="287"}
::

### States

A button can be disabled, loading, pressed or expanded. From left to right,
here's one at rest, disabled, disabled but still focusable, loading, a pressed
toggle and a menu button:

::inkline-example{example="button/ButtonStates" title="Button states"}
::

Each state comes from a prop:

| State                  | Props                                  | What people get                                                            |
| ---------------------- | -------------------------------------- | -------------------------------------------------------------------------- |
| Disabled               | `disabled`                             | A button they can't press or reach with `Tab`.                             |
| Disabled but focusable | `disabled` and `focusableWhenDisabled` | A button they can't press and can still reach, to learn why.               |
| Loading                | `loading`                              | A spinner over the label. The button keeps its focus and can't be pressed. |
| Pressed                | `ariaPressed`                          | A toggle button that shows whether it's on.                                |
| Expanded               | `ariaExpanded`                         | A button that shows whether its menu or dialog is open.                    |

[Accessibility](#accessibility) says which state to reach for, and what each
one does for people using a keyboard or a screen reader.

### Links

A button that takes you somewhere is a link. Give it an `href`, and it renders
an `<a>` that looks like the button:

::inkline-example{example="button/ButtonLink" title="A button that links"}
::

### Full width

`block` stretches the button to the full width of its container:

::inkline-example{example="button/ButtonBlock" title="A full-width button"}
::

### Emphasis

We recommend one primary action per view, with the others in quieter variants,
so the main action stands out. Here, "Publish post" is `solid` and `primary`,
"Schedule…" is `outline` and "Cancel" is `ghost`:

::inkline-example{example="button/ButtonHierarchy" title="Buttons ranked by emphasis"}
::

## Accessibility

The Button renders a native `<button>`, so it gets its role, focus, `Enter`,
`Space` and form submission from the browser. With an `href`, it renders a
native `<a>` instead. The [Open Components Button](https://opencomponents.dev/docs/components/button)
standard has the full rules and the reasons behind them. This section covers
what the Button already does, and then what's left to you.

### Keyboard

| Key     | What it does                                                                                 |
| ------- | -------------------------------------------------------------------------------------------- |
| `Enter` | Presses the button, or follows the link.                                                     |
| `Space` | Presses the button. A link doesn't respond to it.                                            |
| `Tab`   | Moves focus to the button. It skips a `disabled` one, unless it has `focusableWhenDisabled`. |

A loading button keeps its focus, and so does a disabled one that stays
focusable. A click, `Enter` or `Space` does nothing on either.

### What's built in

The Button's behavior does these for you, and the
[headless Button](/docs/components/button/headless) has them too:

- **A name on icon-only buttons.** An `iconOnly` button keeps its `label` in
  the page as hidden text. It names the button, so a screen reader says "Delete"
  and not nothing.
- **Quiet icons.** The `leading` and `trailing` slots and the spinner are hidden
  from assistive technology, since the label names the button.
- **Loading that keeps your place.** A loading button keeps its focus and its
  name, and blocks its own click and its form's submission. It announces
  `loadingLabel` in a polite live region outside the button.
- **Disabled buttons people can find.** With `focusableWhenDisabled`, a disabled
  button stays in the tab order with `aria-disabled="true"`, and a click, `Enter`
  or `Space` does nothing.
- **Links that stay links.** A disabled or loading link loses its `href`, so it
  can't be followed, and keeps `role="link"` with `aria-disabled="true"`.

The Button's styles follow the standard's stylesheet rules too, and the
[Button recipe](/docs/components/button/recipe) carries them to your own markup.
They style each state from the attribute that exposes it, so what people see and
what assistive technology reports can't drift apart:

- **Contrast.** Every label keeps at least 4.5:1 against its background at rest,
  on hover, and when active, pressed or expanded, in every color and variant and
  in both color modes ([WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).
  `warning` takes a dark label, since a white one falls below 4.5:1 on it. Every
  border keeps at least 3:1 against the surface it's meant for
  ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).
- **Focus.** Keyboard focus shows a 2px solid ring in `color.focus`, 2px away
  from the button, on `:focus-visible` only
  ([WCAG 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)).
  `color.focus` is `color.primary` unless you set it, and the ring keeps at
  least 3:1 against the page.
- **Target size.** Every button is at least 24 × 24px
  ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)),
  and its smallest size is in `rem`, so it grows with larger text. On touch
  screens, an invisible hit area grows every button to at least 44 × 44px.
- **Stable size.** No state changes the button's size or position. States
  change its colors, its cursor and its opacity.
- **Hover.** Hover styles apply only on devices that can hover. A tap on a
  touch screen doesn't leave a button looking hovered.
- **Forced colors.** In forced colors mode, the focus ring uses `Highlight`,
  and the `link` variant gets a border, so it keeps an edge. Pressed and expanded
  buttons use `Highlight` and `HighlightText`, and disabled ones use `GrayText`.
- **More contrast.** With `prefers-contrast: more`, the `outline` and `subtle`
  borders take the label's color at full strength.
- **Motion.** The styles only fade colors. Nothing moves when someone asks
  for reduced motion.
- **Right-to-left.** The inline padding is the same on both sides. It mirrors
  in right-to-left layouts.

### What's left to you

These are the rules that change what you write:

- **Name icon-only buttons.** Give an `iconOnly` button a `label` anyway, as
  [Icons](#icons) shows. The Button hides it from view and keeps it as the
  button's name.
- **Keep a disabled button focusable when people need to find it.** `disabled`
  takes the button out of the tab order, so people can't reach it to learn why
  it's disabled. Add `focusableWhenDisabled` to keep it there. The
  standard's [Disabled](https://opencomponents.dev/docs/components/button/ux#disabled)
  section says when to disable a button at all.
- **Use `loading` for a button that's busy.** Set `loadingLabel` to what's
  happening, and the Button announces it when loading starts. As
  [MDN's guide to live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions) explains, screen readers only announce changes to a live region that's already in the page,
  so the button adds the region when it's focused or pressed, before its click.
  A button that starts loading without either, like one your code sets loading
  on page load, may not be announced the first time.
- **Give a button that goes somewhere an `href`.** Buttons do things, and links
  go places. With an `href`, the Button renders an `<a>`, so `Enter` follows it,
  `Space` doesn't, and people can open it in a new tab. `type` and `ariaPressed`
  don't apply to a link, and it renders neither.
- **Set the ARIA of toggle and menu buttons.** Set `ariaPressed` on a button
  that turns something on and off, and `ariaHaspopup`, `ariaExpanded` and
  `ariaControls` on one that opens a menu. The standard's
  [Toggle buttons](https://opencomponents.dev/docs/components/button/ux#toggle-buttons)
  and [Menu buttons](https://opencomponents.dev/docs/components/button/ux#menu-buttons)
  sections say how to label each one, and what the menu itself has to handle.
- **Match `light` and `dark` to the surface.** Their borders keep 3:1 only
  against the surface they're meant for, so put `light` buttons on dark surfaces
  and `dark` ones on light surfaces.

### Before the page's code runs

Until the page runs its code, a loading button and a focusable disabled one
render natively disabled. That way they can't submit a form before the page is ready.
On Astro, which runs no client code, they stay that way: they can't be focused,
and nothing is announced.

## Customization

Now let's look at how to change the Button's look. Start with the smallest
change that gets you there:

| To change                                          | Use                                        | Where                                               |
| -------------------------------------------------- | ------------------------------------------ | --------------------------------------------------- |
| The colors, spacing and radii of every component   | The design tokens the Button's styles read | [Theming](/docs/getting-started/theming)            |
| One Button, or the Buttons in one part of your app | Your own CSS, on the Button's attributes   | [Style it from your CSS](#style-it-from-your-css)   |
| The whole look                                     | `IButtonBase`, with CSS of your own        | [Headless Button](/docs/components/button/headless) |
| The look of markup that isn't `IButton`            | `useButtonRecipe()`                        | [Button recipe](/docs/components/button/recipe)     |

### Style it from your CSS

The Button's root element has the class `button`. It shows its variant, color
and size in `data-variant`, `data-color` and `data-size`, and its icon-only and
loading states in `data-icon-only` and `data-loading`. Your CSS can target them
there:

```css
.button[data-variant="solid"][data-color="primary"] {
	font-weight: 600;
	letter-spacing: 0.01em;
}
```

A `class` you give the Button lands on the same element, as `className` does in
React. [Data attributes](#data-attributes) lists every attribute and the markup
around it.

Each size sets the icon size in the `--button--icon--size` custom property. The
recipe's [Change the icon size](/docs/components/button/recipe#change-the-icon-size)
section shows how to set your own.

## API reference

`IButton` has the same props, slots and events in every framework. Each
framework writes a slot and a listener in its own way, as [Icons](#icons) and
[Run code on a click](#run-code-on-a-click) show.

### Props

| Prop                    | Type                                                                                      | Default     | Description                                                                                |
| ----------------------- | ----------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------ |
| `label`                 | `string`                                                                                  | None        | The button's text. The default slot wins over it.                                          |
| `color`                 | `primary \| secondary \| success \| info \| warning \| error \| light \| dark \| neutral` | `neutral`   | What the action means.                                                                     |
| `variant`               | `solid \| outline \| soft \| subtle \| ghost \| link`                                     | `solid`     | How much attention the button asks for.                                                    |
| `size`                  | `xs \| sm \| md \| lg \| xl`                                                              | `md`        | How big the button is.                                                                     |
| `type`                  | `button \| submit \| reset`                                                               | `button`    | The native button's type. A link has none.                                                 |
| `href`                  | `string`                                                                                  | None        | Renders a link (`<a href>`) that looks like the button.                                    |
| `disabled`              | `boolean`                                                                                 | `false`     | Disables the button and takes it out of the tab order.                                     |
| `focusableWhenDisabled` | `boolean`                                                                                 | `false`     | Keeps a disabled button in the tab order, with `aria-disabled`.                            |
| `loading`               | `boolean`                                                                                 | `false`     | Shows a spinner and blocks activation. The button keeps its focus and its name.            |
| `loadingLabel`          | `string`                                                                                  | `"Loading"` | Announced to screen readers when loading starts.                                           |
| `iconOnly`              | `boolean`                                                                                 | `false`     | Shows only the leading icon. The label is visually hidden and still names the button.      |
| `block`                 | `boolean`                                                                                 | `false`     | Stretches the button to the full width of its container.                                   |
| `id`                    | `string`                                                                                  | None        | The native button's `id`.                                                                  |
| `ariaLabel`             | `string`                                                                                  | None        | The native button's `aria-label`. We recommend a `label`, which an icon-only button hides. |
| `ariaDescribedby`       | `string`                                                                                  | None        | The native button's `aria-describedby`.                                                    |
| `ariaPressed`           | `boolean`                                                                                 | None        | The native button's `aria-pressed`, for a toggle button.                                   |
| `ariaExpanded`          | `boolean`                                                                                 | None        | The native button's `aria-expanded`, for a button that opens a menu or a dialog.           |
| `ariaHaspopup`          | `true \| menu \| listbox \| tree \| grid \| dialog`                                       | None        | The native button's `aria-haspopup`.                                                       |
| `ariaControls`          | `string`                                                                                  | None        | The native button's `aria-controls`.                                                       |

A prop you leave unset renders no attribute. A Button without `ariaPressed`
isn't a toggle.

### Slots

| Slot       | Holds                                                                    |
| ---------- | ------------------------------------------------------------------------ |
| `default`  | The label, in place of `label`.                                          |
| `leading`  | An icon before the label, which is also the icon of an icon-only button. |
| `trailing` | An icon after the label. An icon-only button doesn't show it.            |

Both icon slots are hidden from assistive technology, since the label names the
button.

### Events

| Event   | Payload | Fires                                                                       |
| ------- | ------- | --------------------------------------------------------------------------- |
| `click` | none    | When the native button or link is clicked, unless it's disabled or loading. |

Listen with `onClick` in React and Solid, `@click` in Vue, `onclick` in Svelte,
`onClick$` in Qwik and `(ufClick)` in Angular. Astro renders on the server, so
nothing listens there. `click` carries no event object: to call
`preventDefault()` or read the modifier keys, listen to `click` on an element
around the button, where the native event still bubbles.

### Data attributes

The Button shows its props on its root element, and names its parts with
`data-slot`. Your CSS and your tests can read them:

| Attribute        | On                  | Value                                        |
| ---------------- | ------------------- | -------------------------------------------- |
| `data-variant`   | The root            | The variant in effect, like `solid`.         |
| `data-color`     | The root            | The color in effect, like `neutral`.         |
| `data-size`      | The root            | The size in effect, like `md`.               |
| `data-icon-only` | The root            | Present on an icon-only button.              |
| `data-loading`   | The root            | Present while the button is loading.         |
| `data-slot`      | The root's children | `leading`, `label`, `trailing` or `spinner`. |

A `primary` Button with a leading icon renders this:

```html
<button type="button" class="button ..." data-variant="solid" data-color="primary" data-size="md">
	<span data-slot="leading" aria-hidden="true"><svg>...</svg></span>
	<span data-slot="label">New project</span>
</button>
```

The `leading` and `trailing` parts render only when you fill their slots, and
the `spinner` part only while the button is loading.

## Next steps

- [Headless Button](/docs/components/button/headless): the Button's behavior
  under your own CSS.
- [Button recipe](/docs/components/button/recipe): the Button's look on your own
  markup.
- [Theming](/docs/getting-started/theming): the tokens the Button's colors,
  spacing and radii come from.
- [Open Components Button](https://opencomponents.dev/docs/components/button):
  the rules the Button follows, and the reasons behind them.
