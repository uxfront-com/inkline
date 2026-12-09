---
title: Checkbox Group
description: The Checkbox Group in three pieces, its headless behavior, its recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
---

A checkbox group lets people pick any number of options that answer one
question, like which emails they want. Inkline's Checkbox Group renders a
`<fieldset>` that its `<legend>` names, with a native
`<input type="checkbox">` for each option. Its value lists the checked options
in their order, and a "select all" box can check or clear them all. It's
written once and compiled to all seven frameworks, with the same props in each.

The Checkbox Group comes in three pieces, and each one has a page in this
section. The headless Checkbox Group is its behavior, the Checkbox Group recipe
is its look and the styled Checkbox Group is the two together. This page shows
how they fit, and helps you pick the one you need.

Here's the styled Checkbox Group, in each of its states:

::inkline-example{example="checkbox/CheckboxGroupStates" title="Checkbox Group states" :height="440"}
::

## At a glance

| Aspect       | Checkbox Group                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| Styled       | [`ICheckboxGroup`](/docs/components/checkbox-group/styled), from `@inkline/<framework>`                |
| Headless     | [`ICheckboxGroupBase`](/docs/components/checkbox-group/headless), from `@inkline/<framework>/headless` |
| Recipe       | [`useCheckboxGroupRecipe()`](/docs/components/checkbox-group/recipe), from `@inkline/theme`            |
| Element      | `<fieldset>` with a `<legend>`, and an `<input type="checkbox">` inside a `<label>` for each option    |
| Keyboard     | The `Tab` key stops at each box, and `Space` checks or unchecks it                                     |
| Colors       | `neutral`, the default, `light` and `dark`, on every box                                               |
| Sizes        | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                           |
| Orientations | `vertical`, the default, and `horizontal`                                                              |
| States       | Checked, a mixed select-all box, disabled and invalid                                                  |
| Standard     | [Open Components Checkbox Group](https://opencomponents.dev/docs/components/checkbox-group)            |

## How it fits together

A checkbox group is two things: what it does and how it looks. Inkline builds
each one apart from the other. What it does is a headless component, and how
it looks is a [Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put
the two together and you get the styled Checkbox Group:

::component-pieces{headless="ICheckboxGroupBase" recipe="useCheckboxGroupRecipe()" styled="ICheckboxGroup"}
#headless
A fieldset named by its legend, with its disabled state and its ARIA. You put the boxes in it. It has no classes and holds no value.

#recipe
The group's classes for each size and orientation, with its legend, its select-all indent and its invalid boxes styled. It has no markup.

#styled
The headless Checkbox Group with the recipe's classes and a Checkbox for each option. It's the one you use as it comes.
::

The headless Checkbox Group is the `<fieldset>` and its `<legend>`. It
disables, describes and marks invalid the whole group, and the boxes are
yours. The recipe follows the same split. It lays out the group and styles its
legend, and the [Checkbox](/docs/components/checkbox) recipes draw each box.

The styled Checkbox Group renders the headless one with the recipe's classes,
and an [`ICheckbox`](/docs/components/checkbox/styled) for each option. It adds
the `options` prop and a `value` that lists the checked options. It also adds
`selectAll`, a box above the options that's checked when every option is and
mixed when some are. The `color`, `size` and `orientation` props reach every
box, with `neutral`, `md` and `vertical` as their defaults, and the data
attributes are there for your CSS to read.

So what's true of a piece is true of the Checkbox Group it's part of:

- **What the headless Checkbox Group does, the styled Checkbox Group does.**
  They share their legend, their disabled and invalid states and every
  accessibility behavior under
  [What's built in](/docs/components/checkbox-group/styled#whats-built-in).
- **What the recipe styles, the styled Checkbox Group shows.** Every size,
  orientation and state you see on the
  [styled page](/docs/components/checkbox-group/styled#examples) is a class the
  recipes wrote, so markup with those classes looks the same.
- **You can put the two together yourself.** Give the headless Checkbox Group
  the classes of a recipe you've changed, and you have a styled Checkbox Group
  of your own.
  [Use it with `ICheckboxGroupBase`](/docs/components/checkbox-group/recipe#use-it-with-icheckboxgroupbase)
  shows how.

## Which one to use

We recommend the styled Checkbox Group. The other two are for the cases it
doesn't cover:

| You want                                                            | Use                        | You bring                                 | Page                                                                                                      |
| ------------------------------------------------------------------- | -------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| A Checkbox Group that works and looks right as it comes             | `ICheckboxGroup`           | Your question, your options and a state   | [Styled](/docs/components/checkbox-group/styled)                                                          |
| The Checkbox Group's behavior under a design of your own            | `ICheckboxGroupBase`       | The boxes, their value and all of the CSS | [Headless](/docs/components/checkbox-group/headless)                                                      |
| The Checkbox Group's look on markup that isn't an Inkline component | `useCheckboxGroupRecipe()` | The markup and the behavior               | [Recipe](/docs/components/checkbox-group/recipe)                                                          |
| The Checkbox Group's behavior with a recipe you've changed          | Both                       | The recipe's options and the boxes        | [Use it with `ICheckboxGroupBase`](/docs/components/checkbox-group/recipe#use-it-with-icheckboxgroupbase) |

Two cases look like they need more than `ICheckboxGroup`, and don't:

- **Other colors, spacing or radii.** Keep `ICheckboxGroup` and change the
  design tokens its styles read, as [Theming](/docs/getting-started/theming)
  shows.
- **A change to one group, or to the groups in one part of your app.** Keep
  `ICheckboxGroup` and write CSS for its classes and its attributes, as
  [Style it from your CSS](/docs/components/checkbox-group/styled#style-it-from-your-css)
  shows.

Pick the headless Checkbox Group when your design shares nothing with
Inkline's default look, or when one box needs something `options` can't pass,
like a hint for one box or one disabled option. Pick the recipe when the markup
isn't an Inkline component, like a group a server template renders.
