---
title: Carousel
description: Inkline's Carousel in three pieces, the headless behavior, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Data display
---

A carousel lets people go through a few things in one row, like the photos of a flat or a handful of
cards. Many of them move on a timer, so a slide leaves before slow readers finish it, and many loop, so
people go around twice before they notice that they've seen it all.

Inkline's Carousel moves only when people move it, with a swipe, two buttons or the arrow keys, and it
says which slides are in view and stops at the ends. It's written once and compiled to all seven
frameworks, with the same props in each. On Astro it's a list that scrolls by touch and with the arrow
keys, with no buttons.

Many people never go past the first slide, so nothing they have to see belongs after it. For a longer
list, use a grid.

The Carousel comes in three pieces, and each one has a page in this section. The headless Carousel is
its behavior, the Carousel recipe is its look and the styled Carousel is the two together. This page
shows how they fit, and helps you pick the one you need.

Here's the styled Carousel, with a row of cards:

::inkline-example{example="carousel/CarouselCards" title="Cards of flats in a Carousel" :height="207" :height-narrow="212"}
::

## At a glance

| Aspect   | Carousel                                                                                                            |
| -------- | ------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`ICarousel`](/docs/components/carousel/styled), which you copy into your project                                   |
| Headless | [`ICarouselBase`](/docs/components/carousel/headless), from `@inkline/<framework>`                                  |
| Recipe   | [`useCarouselRecipe()`](/docs/components/carousel/recipe), from `@inkline/theme`                                    |
| Element  | A `<div role="group">` that holds the count, two buttons and a `<ul>` with an `<li>` for each slide                 |
| Keyboard | `Tab` goes to the buttons, the list and what's in the slides. On the list, the arrow keys, `Home` and `End` move it |
| Value    | The first slide in view                                                                                             |
| Colors   | `neutral`, the default, `light` and `dark`                                                                          |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                   |
| States   | A button at its end, and no buttons once every slide fits                                                           |
| Standard | [Open Components Carousel](https://opencomponents.dev/docs/components/carousel)                                     |

## How it fits together

A carousel is two things, what it does and how it looks, and Inkline builds each one apart from the
other. What it does is a headless component, with the list, the buttons and the count in its markup. How
it looks is a [Styleframe recipe](https://styleframe.dev/docs/api/recipes) that styles every part and
makes the list scroll.

Put the two together and you get the styled Carousel:

::component-pieces{headless="ICarouselBase" recipe="useCarouselRecipe()" styled="ICarousel"}
#headless
The list, its slides, the buttons, the count, the keys and what screen readers hear. It has no classes, and it leaves the scrolling to your CSS.

#recipe
The classes of every color and size, with each part styled and a list that scrolls and snaps. It has no markup.

#styled
The headless Carousel with the recipe's classes. It's the one you copy into your project.
::

The styled Carousel renders the headless one and hands it the classes the recipe picks for your color
and size, along with every prop you pass. It adds the `color` prop.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Carousel. The other two are for the cases it doesn't cover:

| You want                                                      | Use                                       | You bring                                | Page                                                                                      |
| ------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| A Carousel that works and looks right as it comes             | `ICarousel`                               | Your slides and what each one shows      | [Styled](/docs/components/carousel/styled)                                                |
| The Carousel's behavior under a design of your own            | `ICarouselBase`                           | All of the CSS                           | [Headless](/docs/components/carousel/headless)                                            |
| The Carousel's look on markup that isn't an Inkline component | `useCarouselRecipe()`                     | The markup, and a script for the buttons | [Recipe](/docs/components/carousel/recipe)                                                |
| The Carousel's behavior with a recipe you've changed          | `ICarouselBase` and `useCarouselRecipe()` | The recipe's options                     | [Use it with `ICarouselBase`](/docs/components/carousel/recipe#use-it-with-icarouselbase) |

Some changes look like they need more than `ICarousel`, and don't, like other colors or CSS for one part
of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough) lists
them.

Some sets of things need another component:

| What people do                                       | Use                                                                    |
| ---------------------------------------------------- | ---------------------------------------------------------------------- |
| Browse a few pictures or cards they can live without | The Carousel                                                           |
| Compare things, or look for one of them              | A grid of [Cards](/docs/components/card), all in view                  |
| Pick one of a few views of the same thing            | [Tabs](/docs/components/tabs)                                          |
| Go through a long list                               | A grid with a [Pagination](/docs/components/pagination)                |
| Go through the steps of a task                       | A page for each step, with a [Stepper](/docs/components/stepper) on it |

The standard has the reasons, under
[Which one to use](https://opencomponents.dev/docs/components/carousel/ux#which-one-to-use).
