---
title: Number Input
description: Inkline's Number Input in three pieces, the headless behavior, the recipe's look and the styled field, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A number input lets people type an exact amount or step to it, like a quantity, a price or a weight.
Many change the number without a word: a 12 turns into 8 at a limit, or an order changes as people
scroll past it. Inkline's Number Input reads a number the way people write it, and when something's
wrong with it, it leaves the text alone and says how to fix it in a line under the field. A form
sends the plain number, like `1234.5`.

It's written once and compiled to all seven frameworks, with the same props in each. On Astro it's
the browser's own number field in Inkline's look.

The Number Input comes in three pieces, and each one has a page in this section. The headless Number
Input is its behavior, the Number Input recipe is its look and the styled Number Input is the two
together, ready to copy into your project. This page shows how they fit, and helps you pick the one
you need.

Here's the styled Number Input with a price, a weight and a discount:

::inkline-example{example="number-input/NumberInputUnits" title="A price, a weight and a discount" :height="283"}
::

## At a glance

| Aspect   | Number Input                                                                                                                                                     |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`INumberInput`](/docs/components/number-input/styled), which you copy into your project                                                                         |
| Headless | [`INumberInputBase`](/docs/components/number-input/headless), from `@inkline/<framework>`                                                                        |
| Recipe   | [`useNumberInputRecipe()`](/docs/components/number-input/recipe), from `@inkline/theme`, with the [Input's recipes](/docs/components/input/recipe) for the field |
| Element  | A text `<input>`, a `<button>` on each side of it and a line for the error                                                                                       |
| Value    | A number, or `null` for an empty field                                                                                                                           |
| Keyboard | Up and Down go one step, `Page Up` and `Page Down` go ten                                                                                                        |
| Variants | `default`, the default, `soft` and `ghost`                                                                                                                       |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                                       |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`, the same as the Input's                                                                                            |
| States   | Wrong, required, read-only and disabled                                                                                                                          |
| Standard | [Open Components Number Input](https://opencomponents.dev/docs/components/number-input)                                                                          |

## How it fits together

A number input is two things: what it does and how it looks. Inkline builds each one apart from the
other, so what it does is a headless component and how it looks is a [Styleframe
recipe](https://styleframe.dev/docs/api/recipes). Put the two together and you get the styled Number
Input:

::component-pieces{headless="INumberInputBase" recipe="useNumberInputRecipe()" styled="INumberInput"}
#headless
The text field, the two buttons, the errors and what the form sends. It reads a number in each
language. It has no styles.

#recipe
The classes of the root, with a look for the buttons and the error. The Input's recipes draw the
field and the unit. They have no markup.

#styled
The headless Number Input with the recipes' classes. It's the one you copy into your project.
::

The styled Number Input adds only the look, so the two share their props. It has `color` and
`variant` on top, and the headless one has `classes`.

Every Inkline component is built this way, and [Component
pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Number Input. The other two are for the cases it doesn't cover:

| You want                                                          | Use                | You bring                          | Page                                                                                                |
| ----------------------------------------------------------------- | ------------------ | ---------------------------------- | --------------------------------------------------------------------------------------------------- |
| An amount in a form, typed or stepped                             | `INumberInput`     | Its label, its name and its limits | [Styled](/docs/components/number-input/styled)                                                      |
| The Number Input's behavior under a design of your own            | `INumberInputBase` | All of the CSS                     | [Headless](/docs/components/number-input/headless)                                                  |
| The Number Input's look on markup that isn't an Inkline component | The recipes        | The markup and the behavior        | [Recipe](/docs/components/number-input/recipe)                                                      |
| The Number Input's behavior with a recipe you've changed          | Both               | The recipes' options               | [Use it with `INumberInputBase`](/docs/components/number-input/recipe#use-it-with-inumberinputbase) |

Some changes look like they need more than `INumberInput`, and don't, like other colors or CSS for
one part of your app. [Component
pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough) lists them.

Some numbers need another component:

| What people do                                                   | Use                                                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Give an exact amount, like a quantity, a price or a weight       | The Number Input                                                                     |
| Give digits that aren't an amount, like a card or a phone number | An [Input](/docs/components/input)                                                   |
| Enter a short code they were sent                                | An [OTP Input](/docs/components/otp-input)                                           |
| Pick a rough amount on a known scale, like a volume              | A [Slider](/docs/components/slider)                                                  |
| Pick one of a few numbers with names, like "2 guests"            | A [Radio Group](/docs/components/radio-group) or a [Select](/docs/components/select) |

The standard has the reasons, under [Number Input or something
else?](https://opencomponents.dev/docs/components/number-input/ux#number-input-or-something-else).
