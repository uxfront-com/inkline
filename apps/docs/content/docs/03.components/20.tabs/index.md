---
title: Tabs
description: Inkline's Tabs in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Navigation
---

Tabs let people switch between panels of related content, one at a time, like an
account's profile, its billing and its security. Inkline's Tabs open with a press, with the
arrow keys or from a link to a panel. Every panel stays in the page, so a form in a closed
one keeps what people typed, and they can go read another tab halfway through it and come
back. It's written once and compiled to all seven frameworks, with the same props in each.

Links to other pages aren't tabs, even when they're drawn like them. Put those in a
[Navigation Menu](/docs/components/navigation-menu), which marks the current page for
everyone.

The Tabs comes in three pieces, and each one has a page in this section. The headless Tabs
is its behavior, the Tabs recipe is its look and the styled Tabs is the two together. This
page shows how they fit, and helps you pick the one you need.

Here's the styled Tabs, with an icon for each tab and a count in the first:

::inkline-example{example="tabs/TabsIcons" title="Mail tabs with icons and a count" :height="111"}
::

## At a glance

| Aspect      | Tabs                                                                                                             |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| Styled      | [`ITabs`](/docs/components/tabs/styled), which you copy into your project                                        |
| Headless    | [`ITabsBase`](/docs/components/tabs/headless), from `@inkline/<framework>`                                       |
| Recipe      | [`useTabsRecipe()`](/docs/components/tabs/recipe), from `@inkline/theme`, and three more for markup of your own  |
| Element     | A `<div>` that holds a `<div role="tablist">` of links, `<a role="tab">`, and a `<div role="tabpanel">` for each |
| Keyboard    | `Tab` goes to the open tab, then to its panel. The arrow keys, `Home` and `End` move between tabs                |
| Links       | A link to a panel, or to anything inside it, opens its tab                                                       |
| Orientation | `horizontal`, the default, and `vertical`                                                                        |
| Variants    | `line`, the default, `pill` and `soft`                                                                           |
| Colors      | `neutral`, the default, `light` and `dark`                                                                       |
| Sizes       | `sm`, `md`, the default, and `lg`                                                                                |
| States      | Open or closed, and disabled for each tab                                                                        |
| Standard    | [Open Components Tabs](https://opencomponents.dev/docs/components/tabs)                                          |

## How it fits together

Tabs are two things, what they do and how they look, and Inkline builds each one apart from
the other. What they do is a headless component, with the list, its tabs and their panels in
its markup. How they look is a [Styleframe recipe](https://styleframe.dev/docs/api/recipes)
that styles every part.

Put the two together and you get the styled Tabs:

::component-pieces{headless="ITabsBase" recipe="useTabsRecipe()" styled="ITabs"}
#headless
The tabs, their panels, the keys, the links and the ARIA. It has no classes, and it leaves hiding closed panels before the script to your CSS.

#recipe
The classes of every color, variant, size and orientation, with each part styled. It has no markup.

#styled
The headless Tabs with the recipe's classes. It's the one you copy into your project.
::

The styled Tabs renders the headless one and hands it the classes the recipe picks for your
color, variant, size and orientation, along with every prop you pass. It adds the `color`
and `variant` props, and their defaults, `neutral` and `line`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Tabs. The other two are for the cases it doesn't cover:

| You want                                                 | Use                               | You bring                   | Page                                                                          |
| -------------------------------------------------------- | --------------------------------- | --------------------------- | ----------------------------------------------------------------------------- |
| Tabs that work and look right as they come               | `ITabs`                           | Your tabs and their panels  | [Styled](/docs/components/tabs/styled)                                        |
| The Tabs' behavior under a design of your own            | `ITabsBase`                       | All of the CSS              | [Headless](/docs/components/tabs/headless)                                    |
| The Tabs' look on markup that isn't an Inkline component | The four recipes                  | The markup and the behavior | [Recipe](/docs/components/tabs/recipe)                                        |
| The Tabs' behavior with a recipe you've changed          | `ITabsBase` and `useTabsRecipe()` | The recipe's options        | [Use it with `ITabsBase`](/docs/components/tabs/recipe#use-it-with-itabsbase) |

Some changes look like they need more than `ITabs`, and don't, like other colors or CSS for
one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
