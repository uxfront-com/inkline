---
title: Pagination
description: Inkline's Pagination in three pieces, the headless behavior, the recipes' look and the styled component, and which one to use.
navigation:
  title: Overview
  category: Navigation
---

A pagination lets people go through a long list a page at a time, like their orders or the
results of a search, and come back to a page they've seen. Many lose keyboard users' place on
the last page, where Next disappears with their focus on it, and say nothing to screen readers
when the page changes. Inkline's Pagination keeps Previous and Next in place, and announces the
page people asked for.

It's written once and compiled to all seven frameworks, with the same props in each.

The Pagination comes in three pieces, and each one has a page in this section. The headless
Pagination is its behavior, the Pagination recipe is its look and the styled Pagination is the
two together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Pagination, under a list that changes in place:

::inkline-example{example="pagination/PaginationInPlace" title="A list of orders, changed in place" :height="208" :height-narrow="253"}
::

## At a glance

| Aspect   | Pagination                                                                                                                                            |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IPagination`](/docs/components/pagination/styled), which you copy into your project                                                                 |
| Headless | [`IPaginationBase`, `IPaginationButtonBase` and `IPaginationLinkBase`](/docs/components/pagination/headless), from `@inkline/<framework>`             |
| Recipe   | [`usePaginationRecipe()`, `usePaginationItemRecipe()` and `usePaginationEllipsisRecipe()`](/docs/components/pagination/recipe), from `@inkline/theme` |
| Element  | A `<nav>` around a `<ul>`, with a `<button type="button">` for each control, or an `<a>` with `href`                                                  |
| Keyboard | The `Tab` key goes to each control, `Enter` presses it, and `Space` presses a button                                                                  |
| Variants | `ghost`, the default, `solid`, `outline`, `soft`, `subtle` and `link`                                                                                 |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                            |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                                                     |
| States   | The current page, and Previous or Next disabled at an end                                                                                             |
| Standard | [Open Components Pagination](https://opencomponents.dev/docs/components/pagination)                                                                   |

## How it fits together

A pagination is two things: what it does and how it looks. Inkline builds each one apart from
the other. What it does is three headless components, and how it looks is three
[Styleframe recipes](https://styleframe.dev/docs/api/recipes), one each for the row, its items
and the ellipsis. Put them together and you get the styled Pagination:

::component-pieces{headless="IPaginationBase" recipe="usePaginationRecipe()" styled="IPagination"}
#headless
The landmark, the list and which pages show, with a button or a link for each control in two more parts. It has no classes.

#recipe
The classes of the row and the space in it. Two more recipes style each control and the ellipsis. They have no markup.

#styled
The headless parts with the classes of all three recipes. It's the one you copy into your project.
::

The styled Pagination works out which pages show, renders a headless control for each one and
gives it the classes the recipes pick for your color, variant and size. It adds their defaults
too: `neutral`, `ghost` and `md`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Pagination. The other two are for the cases it doesn't cover:

| You want                                                        | Use                | You bring                       | Page                                                                                            |
| --------------------------------------------------------------- | ------------------ | ------------------------------- | ----------------------------------------------------------------------------------------------- |
| A pagination that works and looks right as it comes             | `IPagination`      | The page and how many there are | [Styled](/docs/components/pagination/styled)                                                    |
| The Pagination's behavior under a design of your own            | The headless parts | All of the CSS                  | [Headless](/docs/components/pagination/headless)                                                |
| The Pagination's look on markup that isn't an Inkline component | The three recipes  | The markup and the behavior     | [Recipe](/docs/components/pagination/recipe)                                                    |
| The Pagination's behavior with recipes you've changed           | All of them        | The recipes' options            | [Use it with `IPaginationBase`](/docs/components/pagination/recipe#use-it-with-ipaginationbase) |

Some changes look like they need more than `IPagination`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

A list people only browse can do better with a "Load more" [Button](/docs/components/button),
and one that fits on a page needs neither. The standard has the reasons, under
[Which one to use](https://opencomponents.dev/docs/components/pagination/ux#which-one-to-use).
