---
title: Radio Group
description: Inkline's Radio Group in three pieces, the headless behavior, the recipes' look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Forms
---

A radio group lets people pick one answer from a short set, like a delivery
speed or a plan. Inkline's Radio Group renders a `<fieldset>` that its
`<legend>` names, with a native `<input type="radio">` for each option. The
radios share a `name`, so `Tab` stops once in the group and the arrow keys move
the answer. It's written once and compiled to all seven frameworks, with the
same props in each.

The Radio Group comes in three pieces, and each one has a page in this section.
The headless Radio Group is its behavior, the Radio Group recipes are its look
and the styled Radio Group is the two together. This page shows how they fit,
and helps you pick the one you need.

Here's the styled Radio Group, in each of its states:

::inkline-example{example="radio/RadioStates" title="Radio Group states" :height="693"}
::

## At a glance

| Aspect       | Radio Group                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Styled       | [`IRadioGroup`](/docs/components/radio-group/styled), which you copy into your project                                                |
| Headless     | [`IRadioGroupBase`, `IRadioBase` and `IRadioFieldBase`](/docs/components/radio-group/headless), from `@inkline/<framework>`           |
| Recipes      | [`useRadioGroupRecipe()`, `useRadioRecipe()` and `useRadioFieldRecipe()`](/docs/components/radio-group/recipe), from `@inkline/theme` |
| Element      | `<fieldset role="radiogroup">` with a `<legend>`, and an `<input type="radio">` inside a `<label>` for each option                    |
| Keyboard     | The `Tab` key stops once in the group, and the arrow keys move the answer                                                             |
| Colors       | `neutral`, the default, `light` and `dark`                                                                                            |
| Sizes        | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                                          |
| Orientations | `vertical`, the default, and `horizontal`                                                                                             |
| States       | Checked, disabled, one option disabled, read-only, required and invalid                                                               |
| Standard     | [Open Components Radio Group](https://opencomponents.dev/docs/components/radio-group)                                                 |

## How it fits together

A radio group is two things: what it does and how it looks. Inkline builds each
one apart from the other. What it does is a headless component, and how it
looks is a set of [Styleframe recipes](https://styleframe.dev/docs/api/recipes).
Put the two together and you get the styled Radio Group:

::component-pieces{headless="IRadioGroupBase" recipe="useRadioGroupRecipe()" styled="IRadioGroup"}
#headless
A fieldset named by its legend, with its hint, its error and its ARIA. Inside it, `IRadioBase` is each radio's label and `IRadioFieldBase` its native radio. They have no classes.

#recipe
The group's classes for each size and orientation, with its legend, hint and error styled. Two more recipes style each option: `useRadioRecipe()` its label and `useRadioFieldRecipe()` its radio, in every color and state. They have no markup.

#styled
The headless Radio Group with the recipes' classes. It's the one you copy into your project.
::

The headless Radio Group is three parts: the `<fieldset>` with its `<legend>`,
the `<label>` of each option and the native radio inside it. The recipes follow
the same split. One lays out the group and styles its legend, hint and error,
one lays out each label and its text, and one draws the circle on each radio.

The styled Radio Group renders the three headless parts and hands them the
classes the recipes pick for your color, size and orientation. It adds the
`options` prop, which renders one radio for each option in an `options` box,
and a `value` that holds the answer. It also adds the `color`, `size` and `orientation` props,
with `neutral`, `md` and `vertical` as their defaults, and the data attributes
your CSS can read.

So what's true of a piece is true of the Radio Group it's part of:

- **What the headless Radio Group does, the styled Radio Group does.** They
  share their legend, their hint and error, their keyboard and every
  accessibility behavior under
  [What's built in](/docs/components/radio-group/styled#whats-built-in).
- **What the recipes style, the styled Radio Group shows.** Every color, size,
  orientation and state you see on the
  [styled page](/docs/components/radio-group/styled#examples) is a class the
  recipes wrote, so markup with those classes looks the same.
- **You can put the two together yourself.** Give the headless parts the
  classes of recipes you've changed, and you have a styled Radio Group of your
  own.
  [Use it with `IRadioGroupBase`](/docs/components/radio-group/recipe#use-it-with-iradiogroupbase)
  shows how.

## Which one to use

We recommend the styled Radio Group. The other two are for the cases it doesn't
cover:

| You want                                                         | Use                             | You bring                               | Page                                                                                             |
| ---------------------------------------------------------------- | ------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| A Radio Group that works and looks right as it comes             | `IRadioGroup`                   | Your question, your options and a state | [Styled](/docs/components/radio-group/styled)                                                    |
| The Radio Group's behavior under a design of your own            | `IRadioGroupBase` and its parts | All of the CSS                          | [Headless](/docs/components/radio-group/headless)                                                |
| The Radio Group's look on markup that isn't an Inkline component | The three recipes               | The markup and the behavior             | [Recipe](/docs/components/radio-group/recipe)                                                    |
| The Radio Group's behavior with recipes you've changed           | Both                            | The recipes' options                    | [Use it with `IRadioGroupBase`](/docs/components/radio-group/recipe#use-it-with-iradiogroupbase) |

Two cases look like they need more than `IRadioGroup`, and don't:

- **Other colors, spacing or radii.** Keep `IRadioGroup` and change the design
  tokens its styles read, as [Theming](/docs/getting-started/theming) shows.
- **A change to one group, or to the groups in one part of your app.** Keep
  `IRadioGroup` and write CSS for its classes and its attributes, as
  [Style it from your CSS](/docs/components/radio-group/styled#style-it-from-your-css)
  shows.

Pick the headless Radio Group when your design shares nothing with Inkline's
default look, or when one radio needs an attribute that `options` can't pass. Pick the recipes when the markup isn't an Inkline component, like
a radio group a server template renders.
