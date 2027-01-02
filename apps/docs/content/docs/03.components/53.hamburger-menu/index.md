---
title: Hamburger Menu
description: Inkline's Hamburger Menu in three pieces, the headless button, the recipe's look and the styled component they make.
navigation:
  title: Overview
  category: Navigation
---

People press the three bars to find a site's other pages. On a phone, that button is often
the only way to them.

Inkline's Hamburger Menu is that button, and the list or the Drawer it opens is yours. It's
named "Menu", it tells screen readers whether the menu is open and its bars turn into an X
while it is. It's written once and compiled to all seven frameworks, with the same props in
each.

The Hamburger Menu comes in three pieces, and each one has a page in this section. The
headless Hamburger Menu is its behavior, the Hamburger Menu recipe is its look and the styled
Hamburger Menu is the two together. This page shows how they fit, and helps you pick the one
you need.

Here's the styled Hamburger Menu, with a list of links. Press it to open the list:

::inkline-example{example="hamburger-menu/HamburgerMenuList" title="A hamburger menu that opens a list" :height="206"}
::

## At a glance

| Aspect     | Hamburger Menu                                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| Styled     | [`IHamburgerMenu`](/docs/components/hamburger-menu/styled), which you copy into your project                   |
| Headless   | [`IHamburgerMenuBase`](/docs/components/hamburger-menu/headless), from `@inkline/<framework>`                  |
| Recipe     | [`useHamburgerMenuRecipe()`](/docs/components/hamburger-menu/recipe), from `@inkline/theme`                    |
| Element    | `<button type="button">`, with `aria-expanded`                                                                 |
| Keyboard   | The `Enter` and `Space` keys press it                                                                          |
| Colors     | `neutral`, the default, `light` and `dark`                                                                     |
| Sizes      | `sm`, `md`, the default, and `lg`                                                                              |
| Animations | `close`, the default, `arrow-up`, `arrow-down`, `arrow-left`, `arrow-right`, `minus` and `plus`                |
| States     | Hover, pressed, focus, open and disabled                                                                       |
| Standard   | [Open Components Hamburger Menu](https://opencomponents.dev/docs/components/hamburger-menu)                    |
| Contract   | [`hamburger-menu.yaml`](https://opencomponents.dev/raw/docs/components/hamburger-menu.yaml), for coding agents |

## How it fits together

A hamburger menu is two things: how it behaves and how it looks. Inkline builds each one apart
from the other. Its behavior is a headless component, and its look is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put the two together and you get
the styled Hamburger Menu:

::component-pieces{headless="IHamburgerMenuBase" recipe="useHamburgerMenuRecipe()" styled="IHamburgerMenu"}
#headless
A native button with a name, the open state and an element for the bars. It has no look of its own.

#recipe
The three bars, the shapes they turn into and the classes of every color and size, with each state styled. It has no markup.

#styled
The headless Hamburger Menu with the recipe's classes. It's the one you copy into your project.
::

The styled Hamburger Menu renders the headless one and hands it the classes the recipe picks
for your color, size and animation, along with every prop you pass. It also gives the recipe
the open state, and that's what turns the bars into an X.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Hamburger Menu. The other two are for the cases it doesn't cover:

| You want                                                | Use                        | You bring                       | Page                                                                                                      |
| ------------------------------------------------------- | -------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------- |
| A Hamburger Menu that works and looks right as it comes | `IHamburgerMenu`           | The list or the Drawer it opens | [Styled](/docs/components/hamburger-menu/styled)                                                          |
| Its behavior under a design of your own                 | `IHamburgerMenuBase`       | All of the CSS                  | [Headless](/docs/components/hamburger-menu/headless)                                                      |
| Its look on markup that isn't an Inkline component      | `useHamburgerMenuRecipe()` | The markup and the behavior     | [Recipe](/docs/components/hamburger-menu/recipe)                                                          |
| Its behavior with a recipe you've changed               | Both                       | The recipe's options            | [Use it with `IHamburgerMenuBase`](/docs/components/hamburger-menu/recipe#use-it-with-ihamburgermenubase) |

Two components bring a menu button of their own, so you don't need this one beside them. For
other jobs, another component does better:

| When people                             | Use                                                                              |
| --------------------------------------- | -------------------------------------------------------------------------------- |
| Move between a site's few main sections | [Navigation Menu](/docs/components/navigation-menu), which brings its own button |
| Move between an app's many pages        | [Sidebar](/docs/components/sidebar), which brings its own button too             |
| Pick an action, like "Rename"           | [Dropdown Menu](/docs/components/dropdown-menu)                                  |

Some changes look like they need more than `IHamburgerMenu`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
