---
title: Spinner
description: Inkline's Spinner in three pieces, the headless markup, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
---

A spinner tells people that something is on its way, like a saved draft, search
results or the next page, when there's no telling how long it'll take.
Inkline's Spinner renders an `<svg>` with a faint track and an indicator that
turns around it. It's hidden from screen readers, so the text beside it says
what's loading, and it takes its size and its color from that text. It's
written once and compiled to all seven frameworks, with no props in any of
them.

The Spinner comes in three pieces, and each one has a page in this section. The
headless Spinner is its markup, the Spinner recipe is its look and the styled
Spinner is the two together. This page shows how they fit, and helps you pick
the one you need.

Here's the styled Spinner in small text, in large text and on its own:

::inkline-example{example="spinner/SpinnerSize" title="Spinner sizes" :height="85"}
::

## At a glance

| Aspect   | Spinner                                                                                   |
| -------- | ----------------------------------------------------------------------------------------- |
| Styled   | [`ISpinner`](/docs/components/spinner/styled), from `@inkline/<framework>`                |
| Headless | [`ISpinnerBase`](/docs/components/spinner/headless), from `@inkline/<framework>/headless` |
| Recipe   | [`useSpinnerCircleRecipe()`](/docs/components/spinner/recipe), from `@inkline/theme`      |
| Element  | `<svg aria-hidden="true">`, with a track and an indicator                                 |
| Keyboard | None, since it can't be focused                                                           |
| Size     | `1em`, the size of the text around it, unless `--spinner--size` sets another              |
| Color    | `currentColor`, the color of the text around it                                           |
| States   | None. It turns while it's in the page, and pulses when someone prefers reduced motion     |
| Used by  | [Button](/docs/components/button/styled#states), while it's loading                       |
| Standard | [Open Components Spinner](https://opencomponents.dev/docs/components/spinner)             |

## How it fits together

A spinner is two things: what it draws and how it moves. Inkline builds each
one apart from the other. What it draws is a headless component, and how it
moves is a [Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put
the two together and you get the styled Spinner:

::component-pieces{headless="ISpinnerBase" recipe="useSpinnerCircleRecipe()" styled="ISpinner"}
#headless
The Spinner's `<svg>`, with its track and its indicator, hidden from screen readers. It has no classes, and it stands still.

#recipe
The classes that size the circle, turn it and pulse it with reduced motion. It has no markup.

#styled
The headless Spinner with the recipe's classes. It's the one you use as it comes.
::

The styled Spinner renders the headless Spinner with two things on its
`<svg>`: the `spinner` class, which the Button's recipe places it by, and the
recipe's classes for its `inherit` size. It has no props to pass on. A class
or an attribute you give it lands on the `<svg>`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows
from it.

## Which one to use

We recommend the styled Spinner. The other two are for the cases it doesn't
cover:

| You want                                                     | Use                        | You bring                         | Page                                                                                   |
| ------------------------------------------------------------ | -------------------------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| A spinner that turns and matches its text as it comes        | `ISpinner`                 | The text that says what's loading | [Styled](/docs/components/spinner/styled)                                              |
| The Spinner's markup under a look of your own                | `ISpinnerBase`             | All of the CSS                    | [Headless](/docs/components/spinner/headless)                                          |
| The Spinner's look on markup that isn't an Inkline component | `useSpinnerCircleRecipe()` | The markup                        | [Recipe](/docs/components/spinner/recipe)                                              |
| The Spinner's markup with a recipe you've changed            | Both                       | The recipe's options              | [Use it with `ISpinnerBase`](/docs/components/spinner/recipe#use-it-with-ispinnerbase) |

Some changes look like they need more than `ISpinner`, and don't, like another
size or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them, and the styled page's
[Customization](/docs/components/spinner/styled#customization) shows the size.
