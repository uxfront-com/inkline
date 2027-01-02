---
title: Alert
description: Inkline's Alert in three pieces, the headless markup, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Feedback
---

An alert tells people something they need to know or fix, right on the page where it
matters, like a payment that failed or storage that's almost full. It stays there for
as long as it's true. Many alerts interrupt screen readers for a message that was on
the page all along, or tell their types apart by color alone.

Inkline's Alert is quiet until you ask it to speak, with `announce`. Each type
has its own icon shape, and a word that screen readers say before the text. It's
written once and compiled to all seven frameworks, with the same props in each.

The Alert comes in three pieces, and each one has a page in this section. The headless
Alert is its markup and its announcement, the Alert recipe is its look and the styled
Alert is the two together. This page shows how they fit, and helps you pick the one you
need.

Here's the styled Alert, with a message alone, with a heading and with actions:

::inkline-example{example="alert/AlertContent" title="A message, one with a heading and one with actions" :height="285" :height-narrow="306"}
::

## At a glance

| Aspect    | Alert                                                                           |
| --------- | ------------------------------------------------------------------------------- |
| Styled    | [`IAlert`](/docs/components/alert/styled), which you copy into your project     |
| Headless  | [`IAlertBase`](/docs/components/alert/headless), from `@inkline/<framework>`    |
| Recipe    | [`useAlertRecipe()`](/docs/components/alert/recipe), from `@inkline/theme`      |
| Element   | A `<div>` with no role                                                          |
| Keyboard  | None of its own. `Tab` reaches its links, its actions and then its close button |
| Types     | `info`, the default, `success`, `warning` and `error`                           |
| Variants  | `outline`, `soft` and `subtle`, the default                                     |
| Sizes     | `sm`, `md`, the default, and `lg`                                               |
| Announced | Only when you set `announce`, for an alert that has just appeared               |
| Standard  | [Open Components Alert](https://opencomponents.dev/docs/components/alert)       |

## How it fits together

An alert is two things: what it says and how it looks. Inkline builds each one apart
from the other. What it says is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you
get the styled Alert:

::component-pieces{headless="IAlertBase" recipe="useAlertRecipe()" styled="IAlert"}
#headless
The icon, the type's word, the parts you give it, the announcement and the close button. It has no classes.

#recipe
The classes of every variant and size, the colors of each type and each part's place. It has no markup.

#styled
The headless Alert with the recipe's classes. It's the one you copy into your project.
::

The styled Alert renders the headless Alert and hands it the classes the recipe picks
for your variant and size, along with every prop you pass. It adds the defaults `subtle`
and `md`, and its close button is Inkline's [Button](/docs/components/button/styled).

The recipe has no color to set. It reads the type from `data-type`, so an
error looks like an error and says so too.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Alert. The other two are for the cases it doesn't cover:

| You want                                                   | Use                | You bring                              | Page                                                                             |
| ---------------------------------------------------------- | ------------------ | -------------------------------------- | -------------------------------------------------------------------------------- |
| An Alert that works and looks right as it comes            | `IAlert`           | Its type and its message               | [Styled](/docs/components/alert/styled)                                          |
| The Alert's markup and announcement under your own design  | `IAlertBase`       | All of the CSS                         | [Headless](/docs/components/alert/headless)                                      |
| The Alert's look on markup that isn't an Inkline component | `useAlertRecipe()` | The markup, the icon and the type word | [Recipe](/docs/components/alert/recipe)                                          |
| The Alert's markup with a recipe you've changed            | All three          | The recipe's options                   | [Use it with `IAlertBase`](/docs/components/alert/recipe#use-it-with-ialertbase) |

Some changes look like they need more than `IAlert`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
