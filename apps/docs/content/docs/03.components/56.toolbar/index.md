---
title: Toolbar
description: Inkline's Toolbar in three pieces, the headless keys, the recipe that lays out the tools and the styled component.
navigation:
  title: Overview
  category: Actions
---

People who format a text or edit an image use the same few tools again and again. With 12 buttons in
a plain row, keyboard users press `Tab` 12 times to get past them. A toolbar makes the whole row
one stop, and the arrow keys move between the tools.

Inkline's Toolbar takes your buttons, Toggle Groups, Selects and menus as they are, and adds that
one stop, the arrow keys and a name for screen readers. It's written once and compiled to all seven
frameworks, with the same props in each.

The Toolbar comes in three pieces, and each one has a page in this section. The headless Toolbar is
its keys and its name, the Toolbar recipe is its look and the styled Toolbar is the two together.
This page shows how they fit, and helps you pick the one you need.

Here's the styled Toolbar, with the tools for a line of text. Press `Tab` once to go in, then use
the arrow keys:

::inkline-example{example="toolbar/ToolbarPlayground" title="A toolbar that formats a line of text" :height="113" :height-narrow="160"}
::

## At a glance

| Aspect      | Toolbar                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------ |
| Styled      | [`IToolbar`](/docs/components/toolbar/styled) and `IToolbarSeparator`, which you copy into your project      |
| Headless    | [`IToolbarBase`](/docs/components/toolbar/headless) and `IToolbarSeparatorBase`, from `@inkline/<framework>` |
| Recipe      | [`useToolbarRecipe()`](/docs/components/toolbar/recipe), from `@inkline/theme`                               |
| Element     | A `<div>`, with `role="toolbar"` once its script runs and `role="group"` until then                          |
| Tools       | Buttons, links, checkboxes, radios and selects, and the Inkline components built on them                     |
| Orientation | `horizontal`, the default, and `vertical`                                                                    |
| Keyboard    | One tab stop. The arrow keys, `Home` and `End` move between the tools                                        |
| Standard    | [Open Components Toolbar](https://opencomponents.dev/docs/components/toolbar)                                |
| Contract    | [`toolbar.yaml`](https://opencomponents.dev/raw/docs/components/toolbar.yaml), for coding agents             |

## How it fits together

A toolbar is two things: the keys that move between its tools, and the row they sit in. Inkline
builds each one apart from the other. The keys are a headless component, and the row is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get the
styled Toolbar:

::component-pieces{headless="IToolbarBase" recipe="useToolbarRecipe()" styled="IToolbar"}
#headless
An element around the tools, with one tab stop, the arrow keys and a name for screen readers. It has no classes.

#recipe
The classes that lay the tools out in a row or a column, wrap them and draw the line between them. It has no markup.

#styled
The headless Toolbar with the recipe's classes, from an `orientation`. It's the one you copy into your project.
::

The tools stay components of their own. A Button in a Toolbar is the same Button as anywhere else,
with its own color, size and events.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Toolbar. The other two are for the cases it doesn't cover:

| You want                                                | Use                  | You bring                         | Page                                                                                   |
| ------------------------------------------------------- | -------------------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| Inkline's tools in one bar                              | `IToolbar`           | The tools, and a name             | [Styled](/docs/components/toolbar/styled)                                              |
| The keys under a design of your own                     | `IToolbarBase`       | All of the CSS                    | [Headless](/docs/components/toolbar/headless)                                          |
| The same look on markup that isn't an Inkline component | `useToolbarRecipe()` | The markup, the name and the keys | [Recipe](/docs/components/toolbar/recipe)                                              |
| The headless Toolbar with a recipe you've changed       | Both                 | The recipe's options              | [Use it with `IToolbarBase`](/docs/components/toolbar/recipe#use-it-with-itoolbarbase) |

Some changes look like they need more than `IToolbar`, and don't, like other colors or CSS for one
part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Some rows of controls need another component:

| What people do                                                               | Use                                                     |
| ---------------------------------------------------------------------------- | ------------------------------------------------------- |
| Reach for three or more tools that act on the same thing                     | The Toolbar                                             |
| Press one or two buttons, or buttons that have nothing to do with each other | [Buttons](/docs/components/button) in a plain row       |
| Go to another page                                                           | The [Navigation Menu](/docs/components/navigation-menu) |
| Pick one of a few views                                                      | The [Toggle Group](/docs/components/toggle-group)       |
| Fill in a field and press the button that uses it                            | The [Field Group](/docs/components/field-group)         |
| Pick an action from a list                                                   | The [Dropdown Menu](/docs/components/dropdown-menu)     |

The standard has the reasons, under
[Use it for three or more tools](https://opencomponents.dev/docs/components/toolbar/ux#use-it-for-three-or-more-tools).
