---
title: Tooltip
description: Inkline's Tooltip in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Overlays
---

A tooltip lets people read a few words about a control before they use it, like
the name of an icon-only button or what an action leaves in place. Inkline's
Tooltip opens when the pointer rests on the control or focus reaches it, and
closes on `Escape`. It stays in view at the edge of the screen, and screen
readers read its text with the control. It's written once and compiled to all
seven frameworks, with the same props in each.

The Tooltip comes in three pieces, and each one has a page in this section. The
headless Tooltip is its behavior, the Tooltip recipe is its look and the styled
Tooltip is the two together. This page shows how they fit, and helps you pick
the one you need.

Here's the styled Tooltip, on a button. Hover over it, or move focus to it. On
Astro, which runs no client code, it stays closed:

::inkline-example{example="tooltip/TooltipDescription" title="A tooltip on a button" :height="168"}
::

## At a glance

| Aspect     | Tooltip                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| Styled     | [`ITooltip`](/docs/components/tooltip/styled), which you copy into your project                              |
| Headless   | [`ITooltipBase`](/docs/components/tooltip/headless), from `@inkline/<framework>`                             |
| Recipe     | [`useTooltipRecipe()` and `useTooltipArrowRecipe()`](/docs/components/tooltip/recipe), from `@inkline/theme` |
| Element    | `<span role="tooltip">`, right after the element it's about                                                  |
| Keyboard   | Focus on the trigger opens it, and `Escape` closes it                                                        |
| Types      | `description`, the default, and `label`                                                                      |
| Placements | `top`, the default, `bottom`, `start` and `end`                                                              |
| Colors     | `dark`, the default, `light` and `neutral`                                                                   |
| Variants   | `solid`, the default, `soft` and `subtle`                                                                    |
| Sizes      | `sm`, `md`, the default, and `lg`                                                                            |
| States     | Closed and open                                                                                              |
| Standard   | [Open Components Tooltip](https://opencomponents.dev/docs/components/tooltip)                                |

## How it fits together

A tooltip is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is
a pair of [Styleframe recipes](https://styleframe.dev/docs/api/recipes), one for
the tooltip and one for its arrow. Put them together and you get the styled
Tooltip:

::component-pieces{headless="ITooltipBase" recipe="useTooltipRecipe()" styled="ITooltip"}
#headless
The text beside its trigger, with when it opens, where it goes and its ARIA. It has no classes.

#recipe
The classes of every color, variant and size, for the tooltip and its arrow. It has no markup.

#styled
The headless Tooltip with the recipe's classes. It's the one you copy into your project.
::

The styled Tooltip renders the headless Tooltip and hands it the classes the
recipe picks for your color, variant and size, along with every prop you pass.
It adds two things: the defaults `dark`, `solid` and `md`, and the recipe's
classes on the arrow.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows
from it.

## Which one to use

We recommend the styled Tooltip. The other two are for the cases it doesn't
cover:

| You want                                                     | Use                                                | You bring                   | Page                                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------- |
| A Tooltip that works and looks right as it comes             | `ITooltip`                                         | Your trigger and your text  | [Styled](/docs/components/tooltip/styled)                                              |
| The Tooltip's behavior under a design of your own            | `ITooltipBase`                                     | All of the CSS              | [Headless](/docs/components/tooltip/headless)                                          |
| The Tooltip's look on markup that isn't an Inkline component | `useTooltipRecipe()` and `useTooltipArrowRecipe()` | The markup and the behavior | [Recipe](/docs/components/tooltip/recipe)                                              |
| The Tooltip's behavior with recipes you've changed           | All three                                          | The recipes' options        | [Use it with `ITooltipBase`](/docs/components/tooltip/recipe#use-it-with-itooltipbase) |

Some changes look like they need more than `ITooltip`, and don't, like other
colors or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
