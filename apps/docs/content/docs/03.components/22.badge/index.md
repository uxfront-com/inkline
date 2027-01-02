---
title: Badge
description: Inkline's Badge in three pieces, the headless markup, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Data display
---

A badge shows people a status or a count at a glance, like "New" on a feature, "Paid"
on an invoice or "3" beside an inbox. Nobody presses it. It sits in the text, a button,
a tab or a heading, and it's read as part of it.

Inkline's Badge can say more to a screen reader than it shows. People see "3", and a
screen reader user hears "3 unread messages". It's written once and compiled to all
seven frameworks, with the same props in each.

The Badge comes in three pieces, and each one has a page in this section. The headless
Badge is its markup, the Badge recipe is its look and the styled Badge is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Badge in seven of its nine colors, each with a word that says its
status:

::inkline-example{example="badge/BadgeColors" title="Badge colors"}
::

For a category or a topic, use a [Tag](/docs/components/tag). A badge says what state
something is in, and a tag says what it's about.

## At a glance

| Aspect   | Badge                                                                                                     |
| -------- | --------------------------------------------------------------------------------------------------------- |
| Styled   | [`IBadge`](/docs/components/badge/styled), which you copy into your project                               |
| Headless | [`IBadgeBase`](/docs/components/badge/headless), from `@inkline/<framework>`                              |
| Recipe   | [`useBadgeRecipe()`](/docs/components/badge/recipe), from `@inkline/theme`                                |
| Element  | A `<span>` with only `<span>` parts, so it's valid in a button, a heading and a paragraph                 |
| Keyboard | None, since it can't be focused                                                                           |
| Colors   | `primary`, `secondary`, `success`, `info`, `warning`, `error`, `light`, `dark` and `neutral`, the default |
| Variants | `solid`, the default, `outline`, `soft` and `subtle`                                                      |
| Sizes    | `xs`, `sm`, the default, `md`, `lg` and `xl`                                                              |
| States   | None: nobody acts on it                                                                                   |
| Standard | [Open Components Badge](https://opencomponents.dev/docs/components/badge)                                 |

## How it fits together

A badge is two things: its markup and how it looks. Inkline builds each one apart from
the other. Its markup is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you
get the styled Badge:

::component-pieces{headless="IBadgeBase" recipe="useBadgeRecipe()" styled="IBadge"}
#headless
The label, its icon and the text that only screen readers get. It has no classes.

#recipe
The classes of every color, variant and size, and the styles that hide the screen reader's text from view. It has no markup.

#styled
The headless Badge with the recipe's classes. It's the one you copy into your project.
::

The styled Badge renders the headless Badge and hands it the classes the recipe picks
for your color, variant and size, along with every prop you pass. It sets the defaults
too: `neutral`, `solid` and `sm`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Badge. The other two are for the cases it doesn't cover:

| You want                                                   | Use                | You bring                          | Page                                                                             |
| ---------------------------------------------------------- | ------------------ | ---------------------------------- | -------------------------------------------------------------------------------- |
| A Badge that reads and looks right as it comes             | `IBadge`           | Its label, and what a count counts | [Styled](/docs/components/badge/styled)                                          |
| The Badge's markup under a design of your own              | `IBadgeBase`       | All of the CSS                     | [Headless](/docs/components/badge/headless)                                      |
| The Badge's look on markup that isn't an Inkline component | `useBadgeRecipe()` | The markup and the hidden text     | [Recipe](/docs/components/badge/recipe)                                          |
| The Badge's markup with a recipe you've changed            | All three          | The recipe's options               | [Use it with `IBadgeBase`](/docs/components/badge/recipe#use-it-with-ibadgebase) |

Some changes look like they need more than `IBadge`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
