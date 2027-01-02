---
title: List
description: Inkline's List in three pieces, the headless rows, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Data display
---

A list shows things of one kind in rows, like a team's members, your messages or the files in a
project. People read down it to find one, then open it or act on it. It often goes wrong when the
whole row is one link with buttons inside, since a screen reader then reads everything in the row
as the link's name.

Inkline's List names each row's link by its label alone, and stretches that link over the row. The
buttons in the row sit above it and do their own job. It's written once and compiled to all seven
frameworks, with the same props in each.

The List comes in three pieces, and each one has a page in this section. The headless List is its
markup, the List recipe is its look and the styled List is the two together. This page shows how
they fit, and helps you pick the one you need.

Here's the styled List, with links for rows and two buttons in each. Press a row, then a button:

::inkline-example{example="list/ListLinks" title="A list of members, each with two buttons" :height="268" :height-narrow="268"}
::

## At a glance

| Aspect   | List                                                                                       |
| -------- | ------------------------------------------------------------------------------------------ |
| Styled   | [`IList`](/docs/components/list/styled), which you copy into your project                  |
| Headless | [`IListBase`](/docs/components/list/headless), from `@inkline/<framework>`                 |
| Recipe   | [`useListRecipe()`](/docs/components/list/recipe), from `@inkline/theme`                   |
| Element  | A `<ul>` or an `<ol>`, with an `<li>` for each row                                         |
| Keyboard | None of its own. `Tab` reaches a row's link or button and then its actions                 |
| Sizes    | `sm`, `md`, the default, and `lg`, each with or without lines between the rows             |
| States   | Hover, pressed and focus on a row people can press, and the current row                    |
| Standard | [Open Components List](https://opencomponents.dev/docs/components/list)                    |
| Contract | [`list.yaml`](https://opencomponents.dev/raw/docs/components/list.yaml), for coding agents |

## How it fits together

A list is two things: its rows and how they look. Inkline builds each one apart from the other. The
rows are a headless component, and how they look is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get the
styled List:

::component-pieces{headless="IListBase" recipe="useListRecipe()" styled="IList"}
#headless
The list and its rows, each with its parts in the order they're read, and the current one marked. It has no classes.

#recipe
The classes of the three sizes and the lines, with the stretched link, the focus ring and the current row's bar. It has no markup.

#styled
The headless List with the recipe's classes. It's the one you copy into your project.
::

The styled List renders the headless List and hands it the class the recipe picks for your size,
along with every prop you pass. It adds two props, `size` and `divided`, and shows each one in a data
attribute.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled List. The other two are for the cases it doesn't cover:

| You want                                                         | Use               | You bring            | Page                                                                          |
| ---------------------------------------------------------------- | ----------------- | -------------------- | ----------------------------------------------------------------------------- |
| A List that works and looks right as it comes                    | `IList`           | Its rows             | [Styled](/docs/components/list/styled)                                        |
| The List's markup under your own design, or other parts in a row | `IListBase`       | All of the CSS       | [Headless](/docs/components/list/headless)                                    |
| The List's look on markup that isn't an Inkline component        | `useListRecipe()` | The markup           | [Recipe](/docs/components/list/recipe)                                        |
| The List's markup with a recipe you've changed                   | Both              | The recipe's options | [Use it with `IListBase`](/docs/components/list/recipe#use-it-with-ilistbase) |
| An image beside text on its own, like a comment                  | The Media recipes | The markup           | [Media recipes](/docs/components/list/recipe#media-recipes)                   |

A List is for things people read down. When they compare things by the same details, use a
[Table](/docs/components/table), and use [Cards](/docs/components/card) for a few things with a large
picture each. The standard's
[Which one to use](https://opencomponents.dev/docs/components/list/ux#which-one-to-use) covers the
other cases.

Some changes look like they need more than `IList`, and don't, like other colors or CSS for one part
of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
