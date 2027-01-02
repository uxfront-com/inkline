---
title: Table
description: Inkline's Table in three pieces, the headless behavior, the recipe's look and the styled component, and which one to use.
navigation:
  title: Overview
  category: Data display
---

A table lets people compare things column by column, like the orders of a shop or the people in a
team. They read along a row, down a column, and find the one that stands out.

Inkline's Table takes your columns and your rows, and draws a native `<table>`. People can sort it
by a header and select its rows, and it says when it's loading, empty or failed. On a narrow
screen it scrolls in a place of its own, and the page stays still. It's written once and compiled
to all seven frameworks, with the same props in each.

The Table comes in three pieces, and each one has a page in this section. The headless Table is
its behavior, the Table recipe is its look and the styled Table is the two together. This page
shows how they fit, and helps you pick the one you need.

Here's the styled Table, sorted by a name, a date or an amount:

::inkline-example{example="table/TableSorting" title="Spending, sorted by its headers" :height="360" :height-narrow="487"}
::

## At a glance

| Aspect    | Table                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------- |
| Styled    | [`ITable`](/docs/components/table/styled), which you copy into your project                                         |
| Headless  | [`ITableBase`](/docs/components/table/headless), from `@inkline/<framework>`                                        |
| Recipe    | [`useTableRecipe()`](/docs/components/table/recipe), from `@inkline/theme`                                          |
| Element   | A native `<table>`, in a region that scrolls when the table is wider than its place                                 |
| Keyboard  | The browser's own keys: `Tab` to each control, `Enter` and `Space` to press it, and the arrow keys to scroll        |
| Colors    | `neutral`, the default, `light` and `dark`                                                                          |
| Variants  | `line`, the default, and `outline`                                                                                  |
| Sizes     | `sm`, `md`, the default, and `lg`                                                                                   |
| States    | Sorted, selected, loading, empty and failed                                                                         |
| Your part | The order of the rows, the pages and any filter. The Table shows the rows you pass                                  |
| Astro     | It shows your rows, your cells and every state. Sorting takes a link, and selecting takes another framework's Table |
| Standard  | [Open Components Table](https://opencomponents.dev/docs/components/table)                                           |

A table isn't a spreadsheet. Its cells take no focus, and the arrow keys never move from one to
the next. For data people edit cell by cell, look for a data grid.

## How it fits together

A table is two things: what it does and how it looks. Inkline builds each one apart from the
other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put the two together and you get the
styled Table:

::component-pieces{headless="ITableBase" recipe="useTableRecipe()" styled="ITable"}
#headless
The `<table>` with its caption and headers, the sort buttons, the checkboxes, the region that scrolls and what screen readers hear. It has no classes.

#recipe
The lines, the text, the row tints, the sticky cells, the arrow and the shadows, in three colors, two variants and three sizes. It has no markup.

#styled
The headless Table with the recipe's class, and Inkline's Checkbox in its rows. It's the one you copy into your project.
::

The styled Table renders the headless Table and hands it the class the recipe picks for your
`color`, `variant` and `size`, along with every other prop you pass. When people can select rows,
it also puts the look of the [Checkbox](/docs/components/checkbox/styled) on each box.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Table. The other two are for the cases it doesn't cover:

| You want                                                   | Use                | You bring                   | Page                                                                             |
| ---------------------------------------------------------- | ------------------ | --------------------------- | -------------------------------------------------------------------------------- |
| A Table that works and looks right as it comes             | `ITable`           | Your columns and your rows  | [Styled](/docs/components/table/styled)                                          |
| The Table's behavior under a design of your own            | `ITableBase`       | All of the CSS              | [Headless](/docs/components/table/headless)                                      |
| The Table's look on markup that isn't an Inkline component | `useTableRecipe()` | The markup and the behavior | [Recipe](/docs/components/table/recipe)                                          |
| The Table's behavior with a recipe you've changed          | Both               | The recipe's options        | [Use it with `ITableBase`](/docs/components/table/recipe#use-it-with-itablebase) |

Some changes look like they need more than `ITable`, and don't, like other colors or CSS for one
part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
