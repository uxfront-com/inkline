---
title: Data Table
description: Inkline Pro's Data Table searches, sorts, pages and selects rows. What it does, its two pieces and which one to use.
navigation:
  title: Overview
  category: Data display
---

A data table lets people find a few rows in many, like one customer's orders in a year of them. They
search for a name, sort by an amount, go through the pages, and then act on the rows they picked.

Inkline Pro's Data Table does all of that from two things you give it, your columns and your rows. You
write no code for the rest. It's compiled to all seven
frameworks, with the same props in each. On Astro it shows the first page of rows, with no working
controls.

It's part of [Inkline Pro](/docs/pro). The headless Data Table is its behavior, and anyone can install
it. The styled Data Table adds the look, and you copy it with a license key.

Here's the styled one, at a desktop's width and at a phone's:

![A table of orders with "ada" in the search. Beside the title is the number 4, and the four orders from Ada are below, with the pages under them.](/pro/data-table-search.png){width="752" height="359"}

![The same table at a phone's width, with the search under the title.](/pro/data-table-search-phone.png){width="374" height="410"}

## At a glance

| Aspect    | Data Table                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------- |
| Styled    | [`IDataTable`](/docs/components/data-table/styled), which you copy into your project with a license key |
| Headless  | [`IDataTableBase`](/docs/components/data-table/headless), from `@inkline-pro/<framework>`               |
| Element   | A native `<table>`, with a search above it and pages below it                                           |
| Keyboard  | The browser's own keys: `Tab` to each control, and `Enter` or `Space` to press it                       |
| Sizes     | `sm`, `md`, the default, and `lg`                                                                       |
| States    | Searched, sorted, selected, loading, empty, no match and failed                                         |
| Your part | The rows, all of them, and the actions on the ones people select                                        |
| Astro     | The title, the count and the first page of rows, with no working controls                               |
| License   | [Inkline Pro](/docs/pro/license), with a 30-day trial                                                   |
| Standard  | [Open Components Table](https://opencomponents.dev/docs/components/table), for the table in it          |

The Data Table works on rows that are in the page already. When a server searches and pages them for
you, use the free [Table](/docs/components/table) and [Pagination](/docs/components/pagination), which
show the rows you pass and leave the rest to your app.

## How it fits together

Like every Inkline component, the Data Table is two things: what it does and how it looks.

- **The headless Data Table** is what it does: the search, the sort buttons, the pages, the checkboxes
  and what screen readers hear. It's built from Inkline's free headless Table and Pagination, and it
  has no classes.
- **The styled Data Table** has the same behavior in Inkline's look. It's made of the free styled
  Table, Input, Button, Checkbox and Pagination, inside one frame. It's the one you copy into your project.

The frame's look is a [Styleframe recipe](https://styleframe.dev/docs/api/recipes), in a file that's
copied along with the component. A free component's recipe is also in `@inkline/theme`, for markup you
write. A Pro one isn't.

[Component pieces](/docs/getting-started/component-pieces) says what follows from building components
this way.

## Which one to use

We recommend the styled Data Table. The other two are for the cases it doesn't cover:

| You want                                            | Use              | You bring                                 | Page                                             |
| --------------------------------------------------- | ---------------- | ----------------------------------------- | ------------------------------------------------ |
| A Data Table that works and looks right as it comes | `IDataTable`     | Your columns, your rows and a license key | [Styled](/docs/components/data-table/styled)     |
| The same behavior under a design of your own        | `IDataTableBase` | All of the CSS                            | [Headless](/docs/components/data-table/headless) |
| Rows your app or your server sorts and pages        | `ITable`         | The order, the search and the pages       | [Table](/docs/components/table)                  |
