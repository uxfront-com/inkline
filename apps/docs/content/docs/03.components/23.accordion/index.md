---
title: Accordion
description: Inkline's Accordion in three pieces, the headless behavior, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Data display
---

An accordion lets people open the sections of a page they need and skip the rest, like
the questions in an FAQ.

In Inkline's Accordion, each section is the browser's own `<details>`, so it opens before any
script loads, and a link to something inside it opens it too. Nothing in a closed section takes
focus. It's written once and compiled to all seven frameworks, with the same props in each.

The Accordion comes in three pieces, and each one has a page in this section. The
headless Accordion is its behavior, the Accordion recipe is its look and the styled
Accordion is the two together. This page shows how they fit, and helps you pick the one
you need.

Here's the styled Accordion, with its first section open:

::inkline-example{example="accordion/AccordionOpen" title="An accordion with its first section open" :height="225" :height-narrow="243"}
::

## At a glance

| Aspect   | Accordion                                                                                                                                                |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IAccordion` and `IAccordionItem`](/docs/components/accordion/styled), which you copy into your project                                                 |
| Headless | [`IAccordionBase` and `IAccordionItemBase`](/docs/components/accordion/headless), from `@inkline/<framework>`                                            |
| Recipe   | [`useAccordionRecipe()` and `useAccordionItemRecipe()`](/docs/components/accordion/recipe), from `@inkline/theme`, and three more for markup of your own |
| Element  | A `<div>`, with a `<details>` for each section and a heading in its `<summary>`                                                                          |
| Keyboard | `Tab` goes to each header, and `Enter` or `Space` opens and closes its section                                                                           |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                               |
| Variants | `solid`, the default, and `ghost`                                                                                                                        |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                                                        |
| States   | Open or closed, for each section, with hover, pressed and focus on its header                                                                            |
| Standard | [Open Components Accordion](https://opencomponents.dev/docs/components/accordion)                                                                        |

## How it fits together

An accordion is two things: what it does and how it looks. Inkline builds each one apart
from the other. What it does is a headless component, and how it looks is a [Styleframe
recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get the styled
Accordion:

::component-pieces{headless="IAccordionBase" recipe="useAccordionRecipe()" styled="IAccordion"}
#headless
The sections, each with its heading, its icon and its open state. It has no classes, and it
opens and closes with no animation.

#recipe
The classes of every color, variant and size, with each part and the animation styled. It
has no markup.

#styled
The headless Accordion with the recipe's classes. It's the one you copy into your project.
::

Each piece covers the Accordion and its sections, so there's a component and a recipe for
both. The styled Accordion renders the headless one and hands it the classes the recipes
pick for your color, variant and size, along with every prop you pass. It adds the
defaults `neutral`, `solid` and `md`, and its sections take their look from it.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Accordion. The other two are for the cases it doesn't cover:

| You want                                                       | Use                                           | You bring                           | Page                                                                                         |
| -------------------------------------------------------------- | --------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------- |
| An Accordion that works and looks right as it comes            | `IAccordion`                                  | The headings and what's under them  | [Styled](/docs/components/accordion/styled)                                                  |
| The Accordion's behavior under a design of your own            | `IAccordionBase`                              | All of the CSS                      | [Headless](/docs/components/accordion/headless)                                              |
| The Accordion's look on markup that isn't an Inkline component | `useAccordionRecipe()` and its parts' recipes | The markup, and any script it needs | [Recipe](/docs/components/accordion/recipe)                                                  |
| The Accordion's behavior with a recipe you've changed          | `IAccordionBase` and the two recipes          | The recipes' options                | [Use it with `IAccordionBase`](/docs/components/accordion/recipe#use-it-with-iaccordionbase) |

Some changes look like they need more than `IAccordion`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
