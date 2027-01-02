---
title: Empty State
description: Inkline's Empty State in three pieces, the headless markup, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Feedback
---

An empty state stands where content would be, like a project list on someone's first day
or a search that finds nothing. It says why there's nothing there, and what people can do
next. Without one, a blank page looks broken, and a screen reader says nothing at all.

Inkline's Empty State is quiet until you ask it to speak, with `announce`. Its heading can
take focus from your code, so people keep their place once they delete the last item in a
list. It's written once and compiled to all seven frameworks, with the same props in each.

The Empty State comes in three pieces, and each one has a page in this section. The headless
Empty State is its markup and its announcement, the Empty State recipe is its look and the
styled Empty State is the two together. This page shows how they fit, and helps you pick the
one you need.

Here's the styled Empty State, in each of the five situations it's for:

::inkline-example{example="empty-state/EmptyStateKinds" title="Five kinds of empty state" :height="760" :height-narrow="1225"}
::

## At a glance

| Aspect    | Empty State                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------- |
| Styled    | [`IEmptyState`](/docs/components/empty-state/styled), which you copy into your project          |
| Headless  | [`IEmptyStateBase`](/docs/components/empty-state/headless), from `@inkline/<framework>`         |
| Recipe    | [`useEmptyStateRecipe()`](/docs/components/empty-state/recipe), from `@inkline/theme`           |
| Element   | A `<div>` with no role                                                                          |
| Keyboard  | None of its own. `Tab` reaches the links in its text and then its actions                       |
| Sizes     | `sm`, `md`, the default, and `lg`                                                               |
| States    | A focus ring on its heading, for when your app moves focus there                                |
| Announced | Only when you set `announce`, for one that has just appeared. On Astro, `announce` does nothing |
| Standard  | [Open Components Empty State](https://opencomponents.dev/docs/components/empty-state)           |

## How it fits together

An empty state is two things: what it says and how it looks. Inkline builds each one apart
from the other. What it says is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get
the styled Empty State:

::component-pieces{headless="IEmptyStateBase" recipe="useEmptyStateRecipe()" styled="IEmptyState"}
#headless
The heading, the parts you give it, in the order they're read, and the announcement. It has no classes.

#recipe
The classes of the three sizes, with each part's place, the icon's size and the heading's focus ring. It has no markup.

#styled
The headless Empty State with the recipe's classes. It's the one you copy into your project.
::

The styled Empty State renders the headless Empty State and hands it the class the recipe
picks for your size, along with every prop you pass. It adds two things: the default size,
`md`, and the size in `data-size`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Empty State. The other two are for the cases it doesn't cover:

| You want                                                         | Use                     | You bring                             | Page                                                                                             |
| ---------------------------------------------------------------- | ----------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------ |
| An Empty State that works and looks right as it comes            | `IEmptyState`           | Its words, its picture and its action | [Styled](/docs/components/empty-state/styled)                                                    |
| The Empty State's markup and announcement under your own design  | `IEmptyStateBase`       | All of the CSS                        | [Headless](/docs/components/empty-state/headless)                                                |
| The Empty State's look on markup that isn't an Inkline component | `useEmptyStateRecipe()` | The markup and the announcement       | [Recipe](/docs/components/empty-state/recipe)                                                    |
| The Empty State's markup with a recipe you've changed            | Both                    | The recipe's options                  | [Use it with `IEmptyStateBase`](/docs/components/empty-state/recipe#use-it-with-iemptystatebase) |

Some changes look like they need more than `IEmptyState`, and don't, like another icon size or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
