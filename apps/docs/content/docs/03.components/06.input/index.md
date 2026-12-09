---
title: Input
description: Inkline's Input in three pieces, the headless behavior, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
---

An input lets people type one line of text, like a name, an email address or an
amount. Inkline's Input renders a native `<input>`, so typing, pasting, autofill
and the phone's keyboard work as they do everywhere else.

It renders one `<input>` for every text `type`. So a Show password button that
switches the `type` keeps the input, its focus and what people typed. Icons and
units sit inside the field, and buttons that act on the value sit at its end.
It's written once and compiled to all seven frameworks, with the same props in
each.

The Input comes in three pieces, and each one has a page in this section. The
headless Input is its behavior, the Input recipe is its look and the styled
Input is the two together. This page shows how they fit, and helps you pick the
one you need.

Here's the styled Input with a Show password button at its end:

::inkline-example{example="input/InputPassword" title="A password input with a Show password button" :height="97"}
::

## At a glance

| Aspect   | Input                                                                                                                                                 |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IInput`](/docs/components/input/styled), from `@inkline/<framework>`                                                                                |
| Headless | [`IInputBase`, `IInputControlBase`, `IInputPrefixBase` and `IInputSuffixBase`](/docs/components/input/headless), from `@inkline/<framework>/headless` |
| Recipe   | [`useInputRecipe()`](/docs/components/input/recipe), from `@inkline/theme`                                                                            |
| Element  | A native `<input>` inside a `<div>`, with a part before it, a part after it and the actions, when you fill them                                       |
| Types    | `text`, the default, `email`, `password`, `search`, `tel` and `url`                                                                                   |
| Keyboard | The browser's own: `Enter` sends its form, and `Tab` moves focus on, to the actions' buttons first                                                    |
| Variants | `default`, the default, `soft` and `ghost`                                                                                                            |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                            |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                                                          |
| States   | Disabled, read-only and invalid                                                                                                                       |
| Standard | [Open Components Input](https://opencomponents.dev/docs/components/input)                                                                             |

## How it fits together

An input is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is
a [Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put the two
together and you get the styled Input:

::component-pieces{headless="IInputBase and its parts" recipe="useInputRecipe()" styled="IInput"}
#headless
A native input with its states, its ARIA and its decorative parts. It has no look.

#recipe
The classes of every color, variant and size, with each state styled. It has no markup.

#styled
The headless Input with the recipe's classes. It's the one you use as it comes.
::

The headless Input is four parts: a `<div>` that holds the others, the native
`<input>`, and a part before it and after it for an icon or a unit. The `<div>`
focuses the input when people press its icons or its padding.

The input is where the behavior lives. It binds its text, and takes every
attribute you pass it. The two parts around it are hidden from screen readers,
since they only decorate the field.

The styled Input renders the headless parts and hands them the classes the
recipe picks for your color, variant and size, along with every prop you pass.
It adds three things: the `color`, `variant` and `size` props, with `neutral`,
`default` and `md` as their defaults, an `actions` slot for the buttons at the
field's end, and a `data-size` attribute on its root.

So what's true of a piece is true of the Input it's part of:

- **What the headless Input does, the styled Input does.** They share their
  props, their `value` binding and every accessibility behavior under
  [What's built in](/docs/components/input/styled#whats-built-in).
- **What the recipe styles, the styled Input shows.** Every variant, color, size
  and state you see on the [styled page](/docs/components/input/styled#examples)
  is a class the recipe wrote, so markup with those classes looks the same.
- **You can put the two together yourself.** Give the headless Input the classes
  of a recipe you've changed, and you have a styled Input on your recipe.
  [Use it with `IInputBase`](/docs/components/input/recipe#use-it-with-iinputbase)
  shows how.

## Which one to use

We recommend the styled Input. The other two are for the cases it doesn't
cover:

| You want                                                   | Use                        | You bring                   | Page                                                                             |
| ---------------------------------------------------------- | -------------------------- | --------------------------- | -------------------------------------------------------------------------------- |
| An Input that works and looks right as it comes            | `IInput`                   | Your label and your state   | [Styled](/docs/components/input/styled)                                          |
| The Input's behavior under a design of your own            | `IInputBase` and its parts | All of the CSS              | [Headless](/docs/components/input/headless)                                      |
| The Input's look on markup that isn't an Inkline component | `useInputRecipe()`         | The markup and the behavior | [Recipe](/docs/components/input/recipe)                                          |
| The Input's behavior with a recipe you've changed          | Both                       | The recipe's options        | [Use it with `IInputBase`](/docs/components/input/recipe#use-it-with-iinputbase) |

Three cases look like they need more than `IInput`, and don't:

- **Other colors, spacing or radii.** Keep `IInput` and change the design tokens
  its styles read, as [Theming](/docs/getting-started/theming) shows.
- **A change to one input, or to the inputs in one part of your app.** Keep
  `IInput` and write CSS for its class and its attributes, as
  [Style it from your CSS](/docs/components/input/styled#style-it-from-your-css)
  shows.
- **A button or a select joined to the field.** Keep `IInput` and put it in a
  [Field Group](/docs/recipes/field-group) with the other control.

Pick the headless Input when your design shares nothing with Inkline's default
look, and the recipe when the markup isn't an Inkline component, like an input
a server template renders.

For more than one line of text, use the [Textarea](/docs/components/textarea).
The Input still renders a `<textarea>` when its `type` is `"textarea"`, and that
keeps working for now, as
[Older names that still work](/docs/components/input/styled#older-names-that-still-work)
says.
