---
title: Popover
description: Inkline's Popover in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Overlays
---

A popover lets people change a few settings, fill in a short form or read a hint
beside the button they pressed, and stay on the page. Inkline's Popover opens from
a Button before your code loads, moves focus in and gives it back, and closes on
`Escape` or on a press outside. It stays in view at the edge of the screen. It's
written once and compiled to all seven frameworks, with the same props in each.

The Popover comes in three pieces, and each one has a page in this section. The
headless Popover is its behavior, the Popover recipe is its look and the styled
Popover is the two together. This page shows how they fit, and helps you pick the
one you need.

Here's the styled Popover, with a few filters in it. Press the button to open it:

::inkline-example{example="popover/PopoverFilters" title="Filters in a popover" :height="296"}
::

## At a glance

| Aspect     | Popover                                                                                                         |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| Styled     | [`IPopover`](/docs/components/popover/styled), which you copy into your project                                 |
| Headless   | [`IPopoverBase`](/docs/components/popover/headless), from `@inkline/<framework>`                                |
| Recipe     | [`usePopoverRecipe()` and four more](/docs/components/popover/recipe), one for each part, from `@inkline/theme` |
| Element    | `<div role="dialog" popover="auto">`, right after the button that opens it                                      |
| Keyboard   | `Enter` or `Space` on the button opens it, and `Escape` closes it                                               |
| Placements | `bottom`, the default, `top`, `start` and `end`                                                                 |
| Colors     | `neutral`, the default, `light` and `dark`                                                                      |
| Variants   | `solid`, the default, `soft` and `subtle`                                                                       |
| Sizes      | `sm`, `md`, the default, and `lg`                                                                               |
| States     | Closed and open                                                                                                 |
| Standard   | [Open Components Popover](https://opencomponents.dev/docs/components/popover)                                   |

## How it fits together

A popover is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is a
set of [Styleframe recipes](https://styleframe.dev/docs/api/recipes), one for each
part of the panel. Put them together and you get the styled Popover:

::component-pieces{headless="IPopoverBase" recipe="usePopoverRecipe()" styled="IPopover"}
#headless
The panel with its title and close button, where it opens, where focus goes and what closes it. It has no classes.

#recipe
The classes of every color, variant and size, for the panel and each of its parts. It has no markup.

#styled
The headless Popover with the recipe's classes. It's the one you copy into your project.
::

The styled Popover renders the headless Popover and hands it the classes the
recipe picks for your color, variant and size, along with every prop you pass. It
adds three things: the defaults `neutral`, `solid` and `md`, the recipe's classes
on the header, the body and the arrow, and an Inkline
[Button](/docs/components/button/styled) that closes it.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from
it.

## Which one to use

We recommend the styled Popover. The other two are for the cases it doesn't cover:

| You want                                                     | Use                                               | You bring                               | Page                                                                                   |
| ------------------------------------------------------------ | ------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------- |
| A Popover that works and looks right as it comes             | `IPopover`                                        | Its Button, its title and what it holds | [Styled](/docs/components/popover/styled)                                              |
| The Popover's behavior under a design of your own            | `IPopoverBase`                                    | All of the CSS                          | [Headless](/docs/components/popover/headless)                                          |
| The Popover's look on markup that isn't an Inkline component | `usePopoverRecipe()` and the recipes of its parts | The markup and the behavior             | [Recipe](/docs/components/popover/recipe)                                              |
| The Popover's behavior with recipes you've changed           | All three                                         | The recipes' options                    | [Use it with `IPopoverBase`](/docs/components/popover/recipe#use-it-with-ipopoverbase) |

Some changes look like they need more than `IPopover`, and don't, like other colors
or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
