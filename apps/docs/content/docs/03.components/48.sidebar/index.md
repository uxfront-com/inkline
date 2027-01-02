---
title: Sidebar
description: Inkline's Sidebar in three pieces, the headless behavior, the recipes' look and the styled component, and which one to use.
navigation:
  title: Overview
  category: Layout
---

A sidebar lets people move between an app's many pages, from a list down one side that stays
in place. They see which page they're on, open the group they need and fold the sidebar when they
want more room for the page.

Inkline's Sidebar takes your links as one list and works out the rest: it marks the current page,
opens the group that page is in and folds to a rail of icons that keep their names. On a small
screen, it moves into a [Drawer](/docs/components/drawer) behind a "Menu" button. It's written once
and compiled to all seven frameworks, with the same props in each.

The Sidebar comes in three pieces, and each one has a page in this section. The headless
Sidebar is its behavior, the Sidebar recipes are its look and the styled Sidebar is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Sidebar, with icons, badges and an action beside each link:

::inkline-example{example="sidebar/SidebarItems" title="A sidebar with icons, badges, actions, a header and a footer" :height="416"}
::

## At a glance

| Aspect       | Sidebar                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| Styled       | [`ISidebar`](/docs/components/sidebar/styled), which you copy into your project                                  |
| Headless     | [`ISidebarBase`](/docs/components/sidebar/headless), from `@inkline/<framework>`                                 |
| Recipes      | [`useSidebarRecipe()`](/docs/components/sidebar/recipe) and one for each part, from `@inkline/theme`             |
| Element      | A `<nav>` with lists of links. A group is a `<details>`                                                          |
| Keyboard     | `Tab` reaches each link and button. `Enter` and `Space` open a group                                             |
| Folded       | With `collapsible`, a rail of icons with a tooltip on each one                                                   |
| Small screen | Under 768px, a "Menu" button that opens it in a Drawer, or the links in the page with `drawer` set to `false`    |
| Colors       | `neutral`, the default, `light` and `dark`                                                                       |
| Variants     | `solid`, the default, `soft` and `subtle`                                                                        |
| Sizes        | `sm`, `md`, the default, and `lg`                                                                                |
| States       | The current page and its group, a group open or closed, the sidebar folded or not, and the Drawer open or closed |
| Astro        | Links and groups work, with `drawer` set to `false`. The fold and the Drawer need another framework's Sidebar    |
| Standard     | [Open Components Sidebar](https://opencomponents.dev/docs/components/sidebar)                                    |

A sidebar holds an app's many pages. The standard says
[when to use something else](https://opencomponents.dev/docs/components/sidebar/ux#sidebar-or-something-else),
like a [Navigation Menu](/docs/components/navigation-menu) for a site's few main sections.

## How it fits together

A sidebar is two things: what it does and how it looks. Inkline builds each one apart from the
other. What it does is a headless component, and how it looks is a set of
[Styleframe recipes](https://styleframe.dev/docs/api/recipes), one for each part. Put the two
together and you get the styled Sidebar:

::component-pieces{headless="ISidebarBase" recipe="useSidebarRecipe()" styled="ISidebar"}
#headless
The links, the groups, the current page, the fold, the Drawer and where focus goes. It has no classes.

#recipe
The panel in three colors, three variants and three sizes, and the look of each part in it. It has no markup.

#styled
The headless Sidebar with the recipes' classes. It's the one you copy into your project.
::

The styled Sidebar renders the headless Sidebar and hands each part its class, for the color,
the variant and the size you pick. It also gives the Drawer, its close button and the rail's
tooltips the look they have in the rest of Inkline.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Sidebar. The other two are for the cases it doesn't cover:

| You want                                                     | Use                                     | You bring                        | Page                                                                                   |
| ------------------------------------------------------------ | --------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------- |
| A Sidebar that works and looks right as it comes             | `ISidebar`                              | Your links and a name            | [Styled](/docs/components/sidebar/styled)                                              |
| The Sidebar's behavior under a design of your own            | `ISidebarBase`                          | All of the CSS                   | [Headless](/docs/components/sidebar/headless)                                          |
| The Sidebar's look on markup that isn't an Inkline component | `useSidebarRecipe()` and its companions | The markup and the behavior      | [Recipe](/docs/components/sidebar/recipe)                                              |
| The Sidebar's behavior with recipes you've changed           | Both                                    | The recipes' options and classes | [Use it with `ISidebarBase`](/docs/components/sidebar/recipe#use-it-with-isidebarbase) |

Some changes look like they need more than `ISidebar`, and don't, like other colors or CSS for
one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
