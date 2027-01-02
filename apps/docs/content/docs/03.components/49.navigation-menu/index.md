---
title: Navigation Menu
description: Inkline's Navigation Menu in three pieces, the headless behavior, the recipe's look and the styled component they make.
navigation:
  title: Overview
  category: Navigation
---

A navigation menu takes people to the main parts of your site, from its header. They open a
section to see what's inside, and a line under a name tells them where they are.

Inkline's Navigation Menu is a row of links and buttons in a named `<nav>`. A press on a
button opens a panel of links. On a small screen, the whole list folds behind a Menu button,
and every link still works before your page's code has loaded. It's written once and compiled
to all seven frameworks, with the same props in each.

The Navigation Menu comes in three pieces, each with a page in this section: the headless
Navigation Menu is its behavior, the Navigation Menu recipe is its look and the styled
Navigation Menu is the two together. This page shows how they fit, and helps you pick the one
you need.

Here's the styled Navigation Menu, in its variants, sizes and colors. Press "Products" to
open it:

::inkline-example{example="navigation-menu/NavigationMenuLooks" title="Navigation Menu variants, sizes and colors" :height="432"}
::

## At a glance

| Aspect   | Navigation Menu                                                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------- |
| Styled   | [`INavigationMenu`](/docs/components/navigation-menu/styled), which you copy into your project                   |
| Headless | [`INavigationMenuBase`](/docs/components/navigation-menu/headless), from `@inkline/<framework>`                  |
| Recipe   | [`useNavigationMenuRecipe()`](/docs/components/navigation-menu/recipe), from `@inkline/theme`                    |
| Element  | `<nav>`, around a `<ul>` of links and buttons                                                                    |
| Keyboard | The `Tab` key reaches each link and button, `Enter` and `Space` open a section and `Escape` closes it            |
| Variants | `ghost`, the default, and `link`                                                                                 |
| Colors   | `neutral`, the default, `light` and `dark`                                                                       |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                |
| States   | Hover, pressed, focus, open, the current page and its section                                                    |
| Standard | [Open Components Navigation Menu](https://opencomponents.dev/docs/components/navigation-menu)                    |
| Contract | [`navigation-menu.yaml`](https://opencomponents.dev/raw/docs/components/navigation-menu.yaml), for coding agents |

## How it fits together

A navigation menu is two things: how it behaves and how it looks. Inkline builds each one
apart from the other. Its behavior is a headless component, its look is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes), and you get the styled
Navigation Menu when you put the two together:

::component-pieces{headless="INavigationMenuBase" recipe="useNavigationMenuRecipe()" styled="INavigationMenu"}
#headless
A named list of links, with buttons that open sections, the marks for the current page and the button for a small screen. It has no classes.

#recipe
The classes of every color, variant and size, with the panels, the folded list and each state styled. It has no markup.

#styled
The headless Navigation Menu with the recipe's classes. It's the one you copy into your project.
::

The styled Navigation Menu renders the headless one and hands it the classes the recipe picks,
along with every prop you pass. It adds three defaults, `neutral`, `ghost` and `md`. It also
draws the button that opens the folded list, with Inkline's Hamburger Menu.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Navigation Menu. The other two are for the cases it doesn't cover:

| You want                                                                        | Use                         | You bring            | Page                                                                                                         |
| ------------------------------------------------------------------------------- | --------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------ |
| A Navigation Menu that works and looks right as it comes                        | `INavigationMenu`           | Its links            | [Styled](/docs/components/navigation-menu/styled)                                                            |
| Its behavior under a design of your own                                         | `INavigationMenuBase`       | All of the CSS       | [Headless](/docs/components/navigation-menu/headless)                                                        |
| Its look on markup that isn't an Inkline component, like one your server writes | `useNavigationMenuRecipe()` | The markup           | [Recipe](/docs/components/navigation-menu/recipe)                                                            |
| Its behavior with a recipe you've changed                                       | Both                        | The recipe's options | [Use it with `INavigationMenuBase`](/docs/components/navigation-menu/recipe#use-it-with-inavigationmenubase) |

It's for a site's few main sections. Another component does a better job when people do
something else:

| When people                                                     | Use                                                              |
| --------------------------------------------------------------- | ---------------------------------------------------------------- |
| Move between many related pages                                 | A sidebar, like Inkline's [`ISidebar`](/docs/components/sidebar) |
| See where a page sits and go back up                            | [Breadcrumb](/docs/components/breadcrumb)                        |
| Switch between panels of one page                               | [Tabs](/docs/components/tabs)                                    |
| Look for your brand, a search or their account beside the links | The [Navbar](/docs/components/navbar), with this one inside      |
| Pick an action, like "Rename"                                   | [Dropdown Menu](/docs/components/dropdown-menu)                  |

Some changes look like they need more than `INavigationMenu`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
