---
title: App Layout
description: Inkline's App Layout in three pieces, the headless frame, the recipe's look and the styled component they make.
navigation:
  title: Overview
  category: Layout
---

The frame around an app is how people keep their place. The header, the links and the page are where
they were a moment ago, whichever page they open. It's also easy to get wrong: a header that covers
the link that has focus, a long sidebar whose last item nobody can reach, or a phone with no room
left to read.

Inkline's App Layout has a slot for each part: your Navbar, your Sidebar, the page, an end panel and
a footer. It renders the page's one `<main>` and a link that takes people straight to it. On a small
screen it's one column. It's written once and compiled to all seven frameworks, with the same props
in each.

The App Layout comes in three pieces, each with a page in this section: the headless App Layout is
its behavior, the App Layout recipe is its look and the styled App Layout is the two together. This
page shows how they fit, and helps you pick the one you need.

Here's the styled App Layout, with every part filled:

::inkline-example{example="app-layout/AppLayoutPanels" title="An App Layout with every part" :height="615" :height-narrow="903"}
::

## At a glance

| Aspect   | App Layout                                                                                                |
| -------- | --------------------------------------------------------------------------------------------------------- |
| Styled   | [`IAppLayout`](/docs/components/app-layout/styled), which you copy into your project                      |
| Headless | [`IAppLayoutBase`](/docs/components/app-layout/headless), from `@inkline/<framework>`                     |
| Recipe   | [`useAppLayoutRecipe()`](/docs/components/app-layout/recipe), from `@inkline/theme`                       |
| Element  | `<div>`, with a skip link, the page's `<main>`, an `<aside>` and a `<footer>` in it                       |
| Keyboard | The first `Tab` reaches the skip link, and `Enter` on it moves focus to the page                          |
| Scroll   | `page`, the default, scrolls the page, and `content` scrolls the content in a frame as tall as the screen |
| Footer   | `content`, the default, puts it under the content, and `frame` across the bottom                          |
| States   | A skip link with focus, and a header and side panels that stay                                            |
| Standard | [Open Components App Layout](https://opencomponents.dev/docs/components/app-layout)                       |
| Contract | [`app-layout.yaml`](https://opencomponents.dev/raw/docs/components/app-layout.yaml), for coding agents    |

## How it fits together

An app layout is two things: how it behaves and how it looks. Inkline builds each one apart from the
other. Its behavior is a headless component, its look is a [Styleframe
recipe](https://styleframe.dev/docs/api/recipes), and you get the styled App Layout when you put the
two together:

::component-pieces{headless="IAppLayoutBase" recipe="useAppLayoutRecipe()" styled="IAppLayout"}
#headless
The parts in one order, the page's one main and a skip link that moves focus to it. It has no
classes.

#recipe
The class that places the parts, with what stays, what scrolls and the one column of a small screen.
It has no markup.

#styled
The headless App Layout with the recipe's class. It's the one you copy into your project.
::

The styled App Layout renders the headless one, hands it the recipe's class and adds nothing else.
The bar and the links in it are components of their own, so you copy those too.

Every Inkline component is built this way, and [Component
pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled App Layout. The other two are for the cases it doesn't cover:

| You want                                                                           | Use                    | You bring                               | Page                                                                                          |
| ---------------------------------------------------------------------------------- | ---------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------- |
| A frame that works and looks right as it comes                                     | `IAppLayout`           | Your Navbar, your Sidebar and your page | [Styled](/docs/components/app-layout/styled)                                                  |
| Its behavior under a design of your own                                            | `IAppLayoutBase`       | All of the CSS                          | [Headless](/docs/components/app-layout/headless)                                              |
| Its look on markup that isn't an Inkline component, like a page your server writes | `useAppLayoutRecipe()` | The markup                              | [Recipe](/docs/components/app-layout/recipe)                                                  |
| Its behavior with a recipe you've changed                                          | Both                   | The recipe's options                    | [Use it with `IAppLayoutBase`](/docs/components/app-layout/recipe#use-it-with-iapplayoutbase) |

It's for an app with a bar, a sidebar or both on every page. Something else does a better job in
these cases:

| When you have                                                    | Use                                                    |
| ---------------------------------------------------------------- | ------------------------------------------------------ |
| A page with no app navigation, like a sign-in page or an article | A `<header>`, a `<main>` and a `<footer>` of your own  |
| Panes that people resize                                         | [Splitter](/docs/components/splitter), inside the page |
| A panel that opens over the page                                 | [Drawer](/docs/components/drawer)                      |
| Only the bar at the top                                          | [Navbar](/docs/components/navbar)                      |
| Only the links down the side                                     | [Sidebar](/docs/components/sidebar)                    |

Some changes look like they need more than `IAppLayout`, and don't, like other colors or CSS for one
part of your app. [Component
pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough) lists them.
