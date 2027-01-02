---
title: Card
description: Inkline's Card in three pieces, the headless markup, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Data display
---

A card groups what people need to know about one thing, like a project, an article
or a product, so they can scan a page of them and open the one they want. Inkline's
Card puts a heading first, and with an `href`, pressing anywhere on it follows its
link while the Buttons inside still do their own job. It needs no script, so it
works the same on Astro. It's written once and compiled to all seven frameworks,
with the same props in each.

The Card comes in three pieces, and each one has a page in this section. The
headless Card is its markup, the Card recipe is its look and the styled Card is the
two together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Card, as a link with a Save button. Press anywhere on it but the
buttons to follow its link:

::inkline-example{example="card/CardLink" title="A card that's a link" :height="451"}
::

## At a glance

| Aspect   | Card                                                                                   |
| -------- | -------------------------------------------------------------------------------------- |
| Styled   | [`ICard`](/docs/components/card/styled), which you copy into your project              |
| Headless | [`ICardBase`](/docs/components/card/headless), from `@inkline/<framework>`             |
| Recipe   | [`useCardRecipe()` and four more](/docs/components/card/recipe), from `@inkline/theme` |
| Element  | An `<article>`, the default, a `<section>` or a `<div>`                                |
| Keyboard | None of its own. `Tab` reaches its link once, then its actions                         |
| Colors   | `neutral`, the default, `light` and `dark`                                             |
| Variants | `solid`, the default, `soft` and `subtle`                                              |
| Sizes    | `sm`, `md`, the default, and `lg`                                                      |
| States   | Hover and focus, from its link, when it has an `href`                                  |
| Standard | [Open Components Card](https://opencomponents.dev/docs/components/card)                |

## How it fits together

A card is two things: its markup and how it looks. Inkline builds each one apart
from the other. Its markup is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and
you get the styled Card:

::component-pieces{headless="ICardBase" recipe="useCardRecipe()" styled="ICard"}
#headless
The heading first, then the parts you give it, and the link in the heading. It has no classes.

#recipe
The classes of every color, variant and size, the link stretched over the card and each part's place. It has no markup.

#styled
The headless Card with the recipe's classes. It's the one you copy into your project.
::

The styled Card renders the headless Card and hands it the classes the recipe picks
for your color, variant and size, along with every prop you pass. It adds the
defaults `neutral`, `solid` and `md`, and marks the size with `data-size`, so the
recipe pads each part to match.

The headless Card alone has no stretched link: only the heading's text follows it,
until a stylesheet stretches it over the card. The recipe does that for the styled
Card, and the [headless Card](/docs/components/card/headless#style-its-states) shows
the rules for your own.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from
it.

## Which one to use

We recommend the styled Card. The other two are for the cases it doesn't cover:

| You want                                                  | Use                                      | You bring                        | Page                                                                          |
| --------------------------------------------------------- | ---------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------- |
| A Card that works and looks right as it comes             | `ICard`                                  | Its heading and what it holds    | [Styled](/docs/components/card/styled)                                        |
| The Card's markup under a design of your own              | `ICardBase`                              | All of the CSS                   | [Headless](/docs/components/card/headless)                                    |
| The Card's look on markup that isn't an Inkline component | `useCardRecipe()` and its parts' recipes | The markup, its heading and link | [Recipe](/docs/components/card/recipe)                                        |
| The Card's markup with a recipe you've changed            | All three                                | The recipe's options             | [Use it with `ICardBase`](/docs/components/card/recipe#use-it-with-icardbase) |

Some changes look like they need more than `ICard`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
