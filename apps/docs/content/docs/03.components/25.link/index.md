---
title: Link
description: Inkline's Link in three pieces, the headless markup, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Navigation
---

Links take people to a page, a section or a file. Inkline's Link renders a native
`<a href>`, so people can open it in a new tab or copy its address. It's underlined in a
sentence, and says so when it opens a new tab. It's written once and compiled to all
seven frameworks, with the same props in each.

The Link comes in three pieces, each with a page in this section: the headless Link is
its markup, the Link recipe is its look and the styled Link is the two together. This
page shows how they fit, and helps you pick the one you need.

Here's the styled Link, in each of its variants:

::inkline-example{example="link/LinkVariants" title="Link variants" :height="104" :height-narrow="200"}
::

## At a glance

| Aspect   | Link                                                                       |
| -------- | -------------------------------------------------------------------------- |
| Styled   | [`ILink`](/docs/components/link/styled), which you copy into your project  |
| Headless | [`ILinkBase`](/docs/components/link/headless), from `@inkline/<framework>` |
| Recipe   | [`useLinkRecipe()`](/docs/components/link/recipe), from `@inkline/theme`   |
| Element  | `<a href>`                                                                 |
| Keyboard | The `Tab` key reaches it, and `Enter` follows it                           |
| Variants | `inline`, the default, and `standalone`                                    |
| Colors   | `primary`, the default, and `neutral`                                      |
| States   | Hover, focus and the current page. There's no disabled link                |
| Standard | [Open Components Link](https://opencomponents.dev/docs/components/link)    |

## How it fits together

A link is two things: its markup and how it looks. Inkline builds each one apart from
the other. Its markup is a headless component, how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes), and you get the styled Link when you
put the two together:

::component-pieces{headless="ILinkBase" recipe="useLinkRecipe()" styled="ILink"}
#headless
A native link with its icons hidden from screen readers and its new-tab words. It has no classes.

#recipe
The classes of both variants and both colors, with each state styled. It has no markup.

#styled
The headless Link with the recipe's classes. It's the one you copy into your project.
::

The styled Link renders the headless Link and hands it the classes the recipe picks for
your variant and color, along with every prop you pass. It adds two defaults, `inline`
and `primary`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Link. The other two are for the cases it doesn't cover:

| You want                                                                  | Use               | You bring               | Page                                                                          |
| ------------------------------------------------------------------------- | ----------------- | ----------------------- | ----------------------------------------------------------------------------- |
| A Link that works and looks right as it comes                             | `ILink`           | Its text and its `href` | [Styled](/docs/components/link/styled)                                        |
| The Link's markup under a design of your own                              | `ILinkBase`       | All of the CSS          | [Headless](/docs/components/link/headless)                                    |
| The Link's look on a link that isn't an Inkline component, like Next.js's | `useLinkRecipe()` | The markup              | [Recipe](/docs/components/link/recipe)                                        |
| The Link's markup with a recipe you've changed                            | Both              | The recipe's options    | [Use it with `ILinkBase`](/docs/components/link/recipe#use-it-with-ilinkbase) |

Other components can be links too. Which one fits depends on where the link sits:

| You want                                                            | Use                                                                                                 |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| To go somewhere from a sentence, a list or a menu                   | The Link                                                                                            |
| To go somewhere as the page's call to action, or from an icon alone | The [Button](/docs/components/button/styled#links) with an `href`                                   |
| To run an action that sits quietly in text, like "Undo"             | The [Button's `link` variant](/docs/components/button/styled#variants), which is still a `<button>` |
| To go to the page about what a tag names                            | The [Tag](/docs/components/tag/styled) with an `href`                                               |
| To go to the one thing a whole card is about                        | The [Card](/docs/components/card/styled) with an `href`                                             |

The standard's
[Link or something else?](https://opencomponents.dev/docs/components/link/ux#link-or-something-else)
has the reasons. Some changes look like they need more than `ILink`, and don't, like other
colors or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
