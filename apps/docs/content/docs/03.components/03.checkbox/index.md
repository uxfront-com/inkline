---
title: Checkbox
description: Inkline's Checkbox in three pieces, the headless behavior, the recipes' look and the styled component they make, and which to use.
navigation:
  title: Overview
---

A checkbox lets people turn one option on or off, like agreeing to the terms or
choosing the emails they get, and send that choice with a form. Inkline's
Checkbox renders a native `<input type="checkbox">` inside a `<label>`, so a
click anywhere on its text checks it. Screen readers announce it as checked, not
checked or mixed. It's written once and compiled to all seven frameworks, with
the same props in each.

The Checkbox comes in three pieces, and each one has a page in this section. The
headless Checkbox is its behavior, the Checkbox recipes are its look and the
styled Checkbox is the two together. This page shows how they fit, and helps you
pick the one you need.

Here's the styled Checkbox, in each of its states:

::inkline-example{example="checkbox/CheckboxStates" title="Checkbox states" :height="386"}
::

## At a glance

| Aspect   | Checkbox                                                                                                               |
| -------- | ---------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`ICheckbox`](/docs/components/checkbox/styled), from `@inkline/<framework>`                                           |
| Headless | [`ICheckboxBase` and `ICheckboxControlBase`](/docs/components/checkbox/headless), from `@inkline/<framework>/headless` |
| Recipes  | [`useCheckboxRecipe()` and `useCheckboxFieldRecipe()`](/docs/components/checkbox/recipe), from `@inkline/theme`        |
| Element  | `<input type="checkbox">` inside a `<label>`                                                                           |
| Keyboard | The `Space` key checks and unchecks it, and `Enter` doesn't                                                            |
| Colors   | `neutral`, the default, `light` and `dark`                                                                             |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                           |
| States   | Checked, mixed, disabled, read-only and invalid                                                                        |
| Standard | [Open Components Checkbox](https://opencomponents.dev/docs/components/checkbox)                                        |

## How it fits together

A checkbox is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is
a pair of [Styleframe recipes](https://styleframe.dev/docs/api/recipes). Put the
two together and you get the styled Checkbox:

::component-pieces{headless="ICheckboxBase, ICheckboxControlBase" recipe="useCheckboxRecipe(), useCheckboxFieldRecipe()" styled="ICheckbox"}
#headless
A `<label>` and the native checkbox inside it, with the mixed and read-only states and their ARIA. It has no classes.

#recipe
The classes of every color and size, one recipe for the label and one for the box, with each state styled. They have no markup.

#styled
The headless Checkbox with the recipes' classes and your label's text. It's the one you use as it comes.
::

The styled Checkbox renders the headless Checkbox's two parts. It hands the
`<label>` the class the wrapper recipe picks for your size, and the
`<input>` the class the field recipe picks for your color and size, along with
every prop you pass. It adds three things: the `label` prop, which it renders as
the text after the box, the default size `md`, which it shows in `data-size`,
and the rule that puts your `class` and `style` on the `<label>` and every other
attribute on the `<input>`.

So what's true of a piece is true of the Checkbox it's part of:

- **What the headless Checkbox does, the styled Checkbox does.** They share
  the box's props, the `checked` binding, the `update:checked` event and every
  accessibility behavior under
  [What's built in](/docs/components/checkbox/styled#whats-built-in).
- **What the recipes style, the styled Checkbox shows.** Every color, size and
  state you see on the [styled page](/docs/components/checkbox/styled#examples)
  is a class the recipes wrote, so markup with those classes looks the same.
- **You can put the two together yourself.** Give the headless Checkbox the
  classes of recipes you've changed, and you have a styled Checkbox of your own.
  [Use it with `ICheckboxBase`](/docs/components/checkbox/recipe#use-it-with-icheckboxbase)
  shows how.

## Which one to use

We recommend the styled Checkbox. The other two are for the cases it doesn't
cover:

| You want                                                      | Use                                                  | You bring                   | Page                                                                                      |
| ------------------------------------------------------------- | ---------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------- |
| A Checkbox that works and looks right as it comes             | `ICheckbox`                                          | Your label and your props   | [Styled](/docs/components/checkbox/styled)                                                |
| The Checkbox's behavior under a design of your own            | `ICheckboxBase` and `ICheckboxControlBase`           | All of the CSS              | [Headless](/docs/components/checkbox/headless)                                            |
| The Checkbox's look on markup that isn't an Inkline component | `useCheckboxRecipe()` and `useCheckboxFieldRecipe()` | The markup and the behavior | [Recipe](/docs/components/checkbox/recipe)                                                |
| The Checkbox's behavior with recipes you've changed           | Both                                                 | The recipes' options        | [Use it with `ICheckboxBase`](/docs/components/checkbox/recipe#use-it-with-icheckboxbase) |

Two cases look like they need more than `ICheckbox`, and don't:

- **Other colors, spacing or radii.** Keep `ICheckbox` and change the design
  tokens its styles read, as [Theming](/docs/getting-started/theming) shows.
- **A change to one checkbox, or to the checkboxes in one part of your app.**
  Keep `ICheckbox` and write CSS for its classes and its attributes, as
  [Style it from your CSS](/docs/components/checkbox/styled#style-it-from-your-css)
  shows.

Pick the headless Checkbox when your design shares nothing with Inkline's
default look, and the recipes when the markup isn't an Inkline component, like a
checkbox a server template renders.
