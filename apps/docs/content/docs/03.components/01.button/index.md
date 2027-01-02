---
title: Button
description: Inkline's Button in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Actions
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
| Styled   | [`IButton`](/docs/components/button/styled), which you copy into your project                             |
| Headless | [`IButtonBase`](/docs/components/button/headless), from `@inkline/<framework>`                            |
| Recipe   | [`useButtonRecipe()`](/docs/components/button/recipe), from `@inkline/theme`                              |
| Element  | `<button type="button">`, or `<a href>` when it has an `href`                                             |
| Keyboard | The `Enter` and `Space` keys activate it, and a link follows on `Enter` only                              |
| Variants | `solid`, the default, `outline`, `soft`, `subtle`, `ghost` and `link`                                     |
| Colors   | `neutral`, the default, `primary`, `secondary`, `success`, `info`, `warning`, `error`, `light` and `dark` |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                              |
| States   | Disabled, disabled but focusable, loading, pressed and expanded                                           |
| Standard | [Open Components Button](https://opencomponents.dev/docs/components/button)                               |
| Contract | [`button.yaml`](/raw/docs/components/button.yaml){external=""}, the Button's API in one file for agents   |

## How it fits together

A button is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is
a [Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put the two
together and you get the styled Button:

::component-pieces{headless="IButtonBase" recipe="useButtonRecipe()" styled="IButton"}
#headless
A native button with its states, its ARIA and its loading message. It has no classes.

#recipe
The classes of every color, variant and size, with each state styled. It has no markup.

#styled
The headless Button with the recipe's classes. It's the one you copy into your project.
::

The styled Button renders the headless Button and hands it the classes the
recipe picks for your color, variant and size, along with every prop you pass.
It adds three things: the defaults `neutral`, `solid` and `md`, the `block` prop
and Inkline's spinner in a loading button.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows
from it.

## Which one to use

We recommend the styled Button. The other two are for the cases it doesn't
cover:

| You want                                                    | Use                 | You bring                   | Page                                                                                |
| ----------------------------------------------------------- | ------------------- | --------------------------- | ----------------------------------------------------------------------------------- |
| A Button that works and looks right as it comes             | `IButton`           | Your label and your props   | [Styled](/docs/components/button/styled)                                            |
| The Button's behavior under a design of your own            | `IButtonBase`       | All of the CSS              | [Headless](/docs/components/button/headless)                                        |
| The Button's look on markup that isn't an Inkline component | `useButtonRecipe()` | The markup and the behavior | [Recipe](/docs/components/button/recipe)                                            |
| The Button's behavior with a recipe you've changed          | Both                | The recipe's options        | [Use it with `IButtonBase`](/docs/components/button/recipe#use-it-with-ibuttonbase) |

Some changes look like they need more than `IButton`, and don't, like other
colors or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
