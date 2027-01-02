---
title: Progress
description: Inkline's Progress in three pieces, the headless behavior, the recipes' look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Feedback
---

A progress bar tells people how far along a task is, like an upload or an export, so they
can decide to wait or to come back later. Inkline's Progress counts in your own unit, like
3 of 10 files, and gives screen readers a percentage that's never ahead of the task. While
nobody knows how far along it is, the bar moves and shows no value.

It's written once and compiled to all seven frameworks, with the same props in each.

The Progress comes in three pieces, and each one has a page in this section. The headless
Progress is its behavior, the Progress recipe is its look and the styled Progress is the
two together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Progress with nothing done, partway and done:

::inkline-example{example="progress/ProgressValues" title="A task at 0%, one at 45% and one that's done" :height="177"}
::

## At a glance

| Aspect   | Progress                                                                                                      |
| -------- | ------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IProgress`](/docs/components/progress/styled), which you copy into your project                             |
| Headless | [`IProgressBase`](/docs/components/progress/headless), from `@inkline/<framework>`                            |
| Recipe   | [`useProgressRecipe()` and `useProgressBarRecipe()`](/docs/components/progress/recipe), from `@inkline/theme` |
| Element  | `<div role="progressbar">`                                                                                    |
| Keyboard | None, since it can't be focused                                                                               |
| Colors   | `primary`, the default, `secondary`, `success`, `info`, `warning`, `error`, `light`, `dark` and `neutral`     |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                  |
| States   | A known value or an unknown length                                                                            |
| Standard | [Open Components Progress](https://opencomponents.dev/docs/components/progress)                               |

## How it fits together

A progress bar is two things: what it tells people and how it looks. Inkline builds each
one apart from the other. What it tells people is a headless component, and how it looks is
a pair of [Styleframe recipes](https://styleframe.dev/docs/api/recipes), one for the track
and one for the fill. Put them together and you get the styled Progress:

::component-pieces{headless="IProgressBase" recipe="useProgressRecipe()" styled="IProgress"}
#headless
The track and its fill, the role, the name and the percentage it works out from your value. It has no classes.

#recipe
The classes of every color and size, and the movement of a bar with no value. A second recipe, `useProgressBarRecipe()`, styles the fill. They have no markup.

#styled
The headless Progress with the classes of both recipes. It's the one you copy into your project.
::

The styled Progress renders the headless Progress, and hands it the classes the recipes pick
for your color and size, along with every prop you pass. It sets two defaults too, `primary`
and `md`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Progress. The other two are for the cases it doesn't cover:

| You want                                                      | Use             | You bring                                | Page                                                                                      |
| ------------------------------------------------------------- | --------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| A bar that reads and looks right as it comes                  | `IProgress`     | Its name, its value and a status message | [Styled](/docs/components/progress/styled)                                                |
| The Progress's behavior under a design of your own            | `IProgressBase` | All of the CSS                           | [Headless](/docs/components/progress/headless)                                            |
| The Progress's look on markup that isn't an Inkline component | Both recipes    | The markup and the percentage            | [Recipe](/docs/components/progress/recipe)                                                |
| The Progress's behavior with recipes you've changed           | All of them     | The recipes' options                     | [Use it with `IProgressBase`](/docs/components/progress/recipe#use-it-with-iprogressbase) |

Some changes look like they need more than `IProgress`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

A progress bar isn't right for every wait:

| What people wait for or look at                          | Use                                                                                                       |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| A task you can count, like an upload                     | The Progress                                                                                              |
| A task of over 10 seconds that nobody can count          | The Progress with no value, and words that say what's happening                                           |
| A few seconds of unknown length, in one part of the page | The [Spinner](/docs/components/spinner)                                                                   |
| An action they just started, like saving                 | A [loading Button](/docs/components/button/styled#states)                                                 |
| A level, like disk usage                                 | The browser's own [`<meter>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meter) |

The standard has the reasons, under
[Which one to use](https://opencomponents.dev/docs/components/progress/ux#which-one-to-use).
