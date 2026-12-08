---
title: Button
description: Inkline's Button in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
---

Buttons let people act on what's in front of them, whether that's saving a
form, sending a message or opening a dialog. Inkline's Button renders a native
`<button>`, or a link when it takes you somewhere. It keeps its focus while it's
loading, and tells screen readers when it's busy. It's written once and compiled
to all seven frameworks, with the same props in each.

The Button comes in three pieces, and each one has a page in this section. The
headless Button is its behavior, the Button recipe is its look and the styled
Button is the two together. This page shows how they fit, and helps you pick the
one you need.

Here's the styled Button, in each of its variants:

::inkline-example{example="button/ButtonVariants" title="Button variants"}
::

## At a glance

| Aspect   | Button                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------- |
| Styled   | [`IButton`](/docs/components/button/styled), from `@inkline/<framework>`                                  |
| Headless | [`IButtonBase`](/docs/components/button/headless), from `@inkline/<framework>/headless`                   |
| Recipe   | [`useButtonRecipe()`](/docs/components/button/recipe), from `@inkline/theme`                              |
| Element  | `<button type="button">`, or `<a href>` when it has an `href`                                             |
| Keyboard | `Enter` and `Space` activate it, and a link follows on `Enter` only                                       |
| Variants | `solid`, the default, `outline`, `soft`, `subtle`, `ghost` and `link`                                     |
| Colors   | `neutral`, the default, `primary`, `secondary`, `success`, `info`, `warning`, `error`, `light` and `dark` |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                              |
| States   | Disabled, disabled but focusable, loading, pressed and expanded                                           |
| Standard | [Open Components Button](https://opencomponents.dev/docs/components/button)                               |

## How it fits together

A button is two things: what it does and how it looks. Inkline builds each one
apart from the other, and the styled Button is what you get when you put them
together:

```text
IButtonBase            +   useButtonRecipe()    =   IButton
the headless Button        the Button recipe        the styled Button
its behavior               its look                 both
```

| Piece                                                 | What it is           | What it brings                                                                                            |
| ----------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------- |
| [`IButtonBase`](/docs/components/button/headless)     | A headless component | The behavior: the native element, its states, its ARIA and its loading message. It has no classes.        |
| [`useButtonRecipe()`](/docs/components/button/recipe) | A Styleframe recipe  | The look: the classes of every color, variant and size, with each state styled. It has no markup.         |
| [`IButton`](/docs/components/button/styled)           | The styled component | Both. It renders `IButtonBase` and gives it the recipe's classes for the color, variant and size you set. |

There's very little in `IButton` itself. Here's what its
[source](https://github.com/uxfront-com/inkline/blob/main/ui/components/src/components/button/styled/IButton.uf.tsx)
comes down to. The full file names every prop where this one says `...props`:

```tsx [IButton.uf.tsx]
import { buttonRecipe } from "virtual:styleframe";

import IButtonBase from "../headless/IButtonBase.uf.tsx";

export default function IButton({ color = "neutral", variant = "solid", size = "md", ...props }) {
	return (
		<IButtonBase
			class={buttonRecipe({ color, variant, size })}
			color={color}
			variant={variant}
			size={size}
			{...props}
		/>
	);
}
```

`buttonRecipe` is what `useButtonRecipe()` returns, a function that picks the
classes for a color, a variant and a size. `IButton` calls it and hands the
classes to `IButtonBase`, along with every prop you pass. It adds three things:
the defaults `neutral`, `solid` and `md`, the `block` prop and
Inkline's spinner in a loading button.

So what's true of a piece is true of the Button it's part of:

- **What `IButtonBase` does, `IButton` does.** They share their props, their
  slots, their `click` event and every accessibility behavior under
  [What's built in](/docs/components/button/styled#whats-built-in).
- **What the recipe styles, `IButton` shows.** Every variant, color, size and
  state you see on the [styled page](/docs/components/button/styled#examples) is
  a class the recipe wrote, so markup with those classes looks the same.
- **You can put the two together yourself.** Give `IButtonBase` the classes of a
  recipe you've changed, and you have a styled Button of your own.
  [Use it with `IButtonBase`](/docs/components/button/recipe#use-it-with-ibuttonbase)
  shows how.

## Which one to use

We recommend the styled Button. The other two are for the cases it doesn't
cover:

| You want                                                    | Use                 | You bring                   | Page                                                                                |
| ----------------------------------------------------------- | ------------------- | --------------------------- | ----------------------------------------------------------------------------------- |
| A Button that works and looks right as it comes             | `IButton`           | Your label and your props   | [Styled](/docs/components/button/styled)                                            |
| The Button's behavior under a design of your own            | `IButtonBase`       | All of the CSS              | [Headless](/docs/components/button/headless)                                        |
| The Button's look on markup that isn't an Inkline component | `useButtonRecipe()` | The markup and the behavior | [Recipe](/docs/components/button/recipe)                                            |
| The Button's behavior with a recipe you've changed          | Both                | The recipe's options        | [Use it with `IButtonBase`](/docs/components/button/recipe#use-it-with-ibuttonbase) |

Two cases look like they need more than `IButton`, and don't:

- **Other colors, spacing or radii.** Keep `IButton` and change the design
  tokens its styles read, as [Theming](/docs/getting-started/theming) shows.
- **A change to one button, or to the buttons in one part of your app.** Keep
  `IButton` and write CSS for its class and its attributes, as
  [Style it from your CSS](/docs/components/button/styled#style-it-from-your-css)
  shows.

Pick the headless Button when your design shares nothing with Inkline's default
look, and the recipe when the markup isn't an Inkline component, like a button a
server template renders.
