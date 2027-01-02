---
title: Navbar
description: Inkline's Navbar in three pieces, the headless behavior, the recipe's look and the styled component they make.
navigation:
  title: Overview
  category: Layout
---

The bar at the top of a site is how people get home, move to another page, search and reach their
account. They look for it in the same place on every page.

Inkline's Navbar is a `<header>` with your brand, your main links, a search and a few actions, in
that order. On a small screen, the search opens from a button. The bar can stay at the top as the
page scrolls, and it never covers what people are on. It's written once and compiled to all seven
frameworks, with the same props in each.

The Navbar comes in three pieces, each with a page in this section: the headless Navbar is its
behavior, the Navbar recipe is its look and the styled Navbar is the two together. This page shows
how they fit, and helps you pick the one you need.

Here's the styled Navbar, with a search beside its links:

::inkline-example{example="navbar/NavbarSearch" title="A Navbar with a search" :height="312"}
::

## At a glance

| Aspect   | Navbar                                                                                                                       |
| -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`INavbar`](/docs/components/navbar/styled), which you copy into your project                                                |
| Headless | [`INavbarBase`](/docs/components/navbar/headless), from `@inkline/<framework>`                                               |
| Recipe   | [`useNavbarRecipe()`](/docs/components/navbar/recipe), from `@inkline/theme`                                                 |
| Element  | `<header>`, the page's banner, with its search in a `role="search"`                                                          |
| Keyboard | The `Tab` key goes through the parts in order. On a small screen, `Enter` and `Space` open the search and `Escape` closes it |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                   |
| Position | `static`, the default, scrolls away with the page, and `sticky` stays at the top                                             |
| States   | Staying at the top, and the open search                                                                                      |
| Standard | [Open Components Navbar](https://opencomponents.dev/docs/components/navbar)                                                  |
| Contract | [`navbar.yaml`](https://opencomponents.dev/raw/docs/components/navbar.yaml), for coding agents                               |

## How it fits together

A navbar is two things: how it behaves and how it looks. Inkline builds each one apart from the
other. Its behavior is a headless component, its look is a [Styleframe
recipe](https://styleframe.dev/docs/api/recipes), and you get the styled Navbar when you put the two
together:

::component-pieces{headless="INavbarBase" recipe="useNavbarRecipe()" styled="INavbar"}
#headless
The bar and its parts, in one order, with a search that opens from a button and a script that measures the bar. It has no classes.

#recipe
The classes of every color, with the row, the search that folds and the bar that stays. It has no markup.

#styled
The headless Navbar with the recipe's classes. It's the one you copy into your project.
::

The styled Navbar renders the headless one and hands it the classes the recipe picks for your color.
It adds one thing: the button that opens the search is Inkline's own Button.

Every Inkline component is built this way, and [Component
pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Navbar. The other two are for the cases it doesn't cover:

| You want                                                                             | Use                 | You bring                              | Page                                                                                |
| ------------------------------------------------------------------------------------ | ------------------- | -------------------------------------- | ----------------------------------------------------------------------------------- |
| A Navbar that works and looks right as it comes                                      | `INavbar`           | Your brand, your links and your search | [Styled](/docs/components/navbar/styled)                                            |
| Its behavior under a design of your own                                              | `INavbarBase`       | All of the CSS                         | [Headless](/docs/components/navbar/headless)                                        |
| Its look on markup that isn't an Inkline component, like a header your server writes | `useNavbarRecipe()` | The markup                             | [Recipe](/docs/components/navbar/recipe)                                            |
| Its behavior with a recipe you've changed                                            | Both                | The recipe's options                   | [Use it with `INavbarBase`](/docs/components/navbar/recipe#use-it-with-inavbarbase) |

It's for the top of a site. Another component does a better job when people do something else:

| When people                                             | Use                                                                    |
| ------------------------------------------------------- | ---------------------------------------------------------------------- |
| Go between a site's main pages                          | [Navigation Menu](/docs/components/navigation-menu), inside the Navbar |
| Move between many related pages                         | [Sidebar](/docs/components/sidebar)                                    |
| Change something with a few tools, like bold and italic | [Toolbar](/docs/components/toolbar/styled)                             |
| Switch between panels of one page                       | [Tabs](/docs/components/tabs)                                          |

Some changes look like they need more than `INavbar`, and don't, like other colors or CSS for one
part of your app. [Component
pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough) lists them.
