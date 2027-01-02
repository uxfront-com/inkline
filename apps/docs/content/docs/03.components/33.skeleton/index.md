---
title: Skeleton
description: Inkline's Skeleton in three pieces, the headless shapes, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Feedback
---

A skeleton shows people the shape of what's coming, like the lines of an article or the
photo on a card, so the page holds still while its content loads. Inkline's Skeleton
draws lines exactly as tall as your text, so nothing moves when the text arrives. It's
visible in light and dark mode, its pulse ends by itself, and screen readers pass over
it, since your page says what's loading in words. It's written once and compiled to all
seven frameworks, with the same props in each.

The Skeleton comes in three pieces, and each one has a page in this section. The headless
Skeleton is its shapes, the Skeleton recipe is its look and the styled Skeleton is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Skeleton in its three shapes, a circle, two lines of text and a block:

::inkline-example{example="skeleton/SkeletonShapes" title="The three shapes, in a post that's loading" :height="262"}
::

## At a glance

| Aspect    | Skeleton                                                                           |
| --------- | ---------------------------------------------------------------------------------- |
| Styled    | [`ISkeleton`](/docs/components/skeleton/styled), which you copy into your project  |
| Headless  | [`ISkeletonBase`](/docs/components/skeleton/headless), from `@inkline/<framework>` |
| Recipe    | [`useSkeletonRecipe()`](/docs/components/skeleton/recipe), from `@inkline/theme`   |
| Element   | `<span aria-hidden="true">`, so it can go inside a paragraph                       |
| Keyboard  | None, since it can't be focused                                                    |
| Shapes    | `text`, the default, `circle` and `block`                                          |
| Size      | A line is as tall as the text around it. A class sizes a circle or a block         |
| Animation | Two pulses, 4 seconds in all, and then it rests. None with reduced motion          |
| States    | None. Your page shows the skeleton or the content                                  |
| Standard  | [Open Components Skeleton](https://opencomponents.dev/docs/components/skeleton)    |

## How it fits together

A skeleton is two things: the shapes it draws and how they look. Inkline builds each one
apart from the other. The shapes are a headless component, and how they look is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put the two together and
you get the styled Skeleton:

::component-pieces{headless="ISkeletonBase" recipe="useSkeletonRecipe()" styled="ISkeleton"}
#headless
The shape and its lines, hidden from screen readers. It has no classes, so there's nothing to see until you style it.

#recipe
The classes of the fill, the corners and the pulse, and the size of each shape. It has no markup.

#styled
The headless Skeleton with the recipe's classes. It's the one you copy into your project.
::

The styled Skeleton renders the headless Skeleton, and hands it the recipe's classes along
with every prop you pass. It picks two of the recipe's options for you: a height that
comes from your text, and round corners for a circle.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Skeleton. The other two are for the cases it doesn't cover:

| You want                                                      | Use                   | You bring                                                         | Page                                                                                      |
| ------------------------------------------------------------- | --------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| A skeleton that fits your text and looks right as it comes    | `ISkeleton`           | A status message, and a class for the size of a circle or a block | [Styled](/docs/components/skeleton/styled)                                                |
| The Skeleton's shapes under a look of your own                | `ISkeletonBase`       | All of the CSS                                                    | [Headless](/docs/components/skeleton/headless)                                            |
| The Skeleton's look on markup that isn't an Inkline component | `useSkeletonRecipe()` | The markup                                                        | [Recipe](/docs/components/skeleton/recipe)                                                |
| The Skeleton's shapes with a recipe you've changed            | Both                  | The recipe's options                                              | [Use it with `ISkeletonBase`](/docs/components/skeleton/recipe#use-it-with-iskeletonbase) |

Some changes look like they need more than `ISkeleton`, and don't, like another gray or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

A skeleton isn't right for every wait:

| What people wait for                                                   | Use                                                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Anything that takes under a second                                     | Nothing                                                                         |
| The first load of content whose layout you know, like a list or a card | The Skeleton                                                                    |
| A few seconds of unknown length, in one part of the page               | The [Spinner](/docs/components/spinner)                                         |
| An action they just started, like saving                               | A [loading Button](/docs/components/button/styled#states)                       |
| New results for content that's already on screen                       | The content they have, and a status message that says it's updating             |
| Something you can measure, or that takes over 10 seconds               | The [Progress](/docs/components/progress), with words that say what's happening |

The standard has the reasons, under
[Which one to use](https://opencomponents.dev/docs/components/skeleton/ux#which-one-to-use).
