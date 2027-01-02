---
title: Breadcrumb
description: Inkline's Breadcrumb in three pieces, the headless trail, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Navigation
---

A breadcrumb shows people where a page sits in your site and takes them back up a level.
It helps most when they came from a search, on a page deep in the site.

Inkline's Breadcrumb renders the steps as an ordered list of links in a named `<nav>`. It
marks the current page for screen readers, and it wraps on a phone. It's written once and
compiled to all seven frameworks, with the same props in each.

The Breadcrumb comes in three pieces, each with a page in this section: the headless
Breadcrumb is its markup, the Breadcrumb recipe is its look and the styled Breadcrumb is
the two together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Breadcrumb, in each of its sizes:

::inkline-example{example="breadcrumb/BreadcrumbSizes" title="Breadcrumb sizes" :height="138" :height-narrow="209"}
::

## At a glance

| Aspect   | Breadcrumb                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------ |
| Styled   | [`IBreadcrumb`](/docs/components/breadcrumb/styled), which you copy into your project                  |
| Headless | [`IBreadcrumbBase`](/docs/components/breadcrumb/headless), from `@inkline/<framework>`                 |
| Recipe   | [`useBreadcrumbRecipe()`](/docs/components/breadcrumb/recipe), from `@inkline/theme`                   |
| Element  | `<nav>`, around an `<ol>` of links                                                                     |
| Keyboard | The `Tab` key reaches each step, and `Enter` follows it                                                |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                      |
| Colors   | `primary`, the default, and `neutral`                                                                  |
| States   | Hover, focus and the current page. Collapsed steps are open or closed                                  |
| Standard | [Open Components Breadcrumb](https://opencomponents.dev/docs/components/breadcrumb)                    |
| Contract | [`breadcrumb.yaml`](https://opencomponents.dev/raw/docs/components/breadcrumb.yaml), for coding agents |

## How it fits together

A breadcrumb is two things: its markup and how it looks. Inkline builds each one apart
from the other. Its markup is a headless component, how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes), and you get the styled
Breadcrumb when you put the two together:

::component-pieces{headless="IBreadcrumbBase" recipe="useBreadcrumbRecipe()" styled="IBreadcrumb"}
#headless
A named trail of links, with the current page marked and the button that opens collapsed steps. It has no classes.

#recipe
The classes of the three sizes, with the separators, the current page and the button styled. It has no markup.

#styled
The headless Breadcrumb with the recipe's classes. It's the one you copy into your project.
::

The styled Breadcrumb renders the headless Breadcrumb and hands it the classes the recipe
picks for your size, along with every prop you pass. It adds two defaults, `md` and
`primary`, and it makes each step a [styled Link](/docs/components/link/styled).

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Breadcrumb. The other two are for the cases it doesn't cover:

| You want                                                                                   | Use                     | You bring            | Page                                                                                            |
| ------------------------------------------------------------------------------------------ | ----------------------- | -------------------- | ----------------------------------------------------------------------------------------------- |
| A Breadcrumb that works and looks right as it comes                                        | `IBreadcrumb`           | Its steps            | [Styled](/docs/components/breadcrumb/styled)                                                    |
| The Breadcrumb's markup under a design of your own                                         | `IBreadcrumbBase`       | All of the CSS       | [Headless](/docs/components/breadcrumb/headless)                                                |
| The Breadcrumb's look on a trail that isn't an Inkline component, like one your CMS writes | `useBreadcrumbRecipe()` | The markup           | [Recipe](/docs/components/breadcrumb/recipe)                                                    |
| The Breadcrumb's markup with a recipe you've changed                                       | Both                    | The recipe's options | [Use it with `IBreadcrumbBase`](/docs/components/breadcrumb/recipe#use-it-with-ibreadcrumbbase) |

Not every page needs a trail. On your home page it would only say "Home", and a site
that's a level or two deep has every page in its menu already. The standard's
[One step](https://opencomponents.dev/docs/components/breadcrumb/ux#one-step) has the
reasons.

Some changes look like they need more than `IBreadcrumb`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
