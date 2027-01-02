---
title: Drawer
description: Inkline's Drawer in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Overlays
---

A drawer lets people do one longer task on top of a page, like filter a list or fill in
an address, and then go back to where they were. Many are a `<div>` that slides in, so
keyboard users tab onto the page behind it and lose their place.

Inkline's Drawer is a
[Dialog](/docs/components/dialog) on an edge of the screen. It moves focus inside, gives
it back when it closes, and asks you before it closes. It's written once and compiled to
all seven frameworks, with the same props in each.

The Drawer comes in three pieces, and each one has a page in this section. The headless
Drawer is its behavior, the Drawer recipe is its look and the styled Drawer is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Drawer, with a set of filters in it. Press the button to open it:

::inkline-example{example="drawer/DrawerPlayground" title="A drawer with filters" :height="448"}
::

## At a glance

| Aspect   | Drawer                                                                                     |
| -------- | ------------------------------------------------------------------------------------------ |
| Styled   | [`IDrawer`](/docs/components/drawer/styled), which you copy into your project              |
| Headless | [`IDrawerBase`](/docs/components/drawer/headless), from `@inkline/<framework>`             |
| Recipe   | [`useDrawerRecipe()` and four more](/docs/components/drawer/recipe), from `@inkline/theme` |
| Element  | A native `<dialog>`, opened with `showModal()`                                             |
| Keyboard | `Tab` and `Shift+Tab` stay inside it, and `Escape` asks to close it                        |
| Sides    | `end`, the default, `start`, `top` and `bottom`                                            |
| Colors   | `neutral`, the default, `light` and `dark`                                                 |
| Variants | `solid`, the default, `soft` and `subtle`                                                  |
| Sizes    | `sm`, `md`, the default, and `lg`, which set the width at the `start` and the `end`        |
| States   | Closed and open. The page behind it is inert while it's open                               |
| Standard | [Open Components Drawer](https://opencomponents.dev/docs/components/drawer)                |

## How it fits together

A drawer is two things: what it does and how it looks. Inkline builds each one apart
from the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you
get the styled Drawer:

::component-pieces{headless="IDrawerBase" recipe="useDrawerRecipe()" styled="IDrawer"}
#headless
The native dialog with its title, close button, body and actions, where focus goes, what asks to close it and the side it's on. It has no classes.

#recipe
The classes of every side, color, variant and size, with the slide, the backdrop and each part styled. It has no markup.

#styled
The headless Drawer with the recipe's classes. It's the one you copy into your project.
::

The styled Drawer renders the headless Drawer and hands it the classes the recipe picks
for your side, color, variant and size, along with every prop you pass. It adds two
things: the defaults `neutral` and `solid`, and an Inkline
[Button](/docs/components/button/styled) that closes it.

The headless Drawer renders the [headless Dialog](/docs/components/dialog/headless), so
the two open, close and move focus the same way.

Every Inkline component is built from these pieces, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Drawer. The other two are for the cases it doesn't cover:

| You want                                                    | Use                                        | You bring                                     | Page                                                                                |
| ----------------------------------------------------------- | ------------------------------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------- |
| A Drawer that works and looks right as it comes             | `IDrawer`                                  | Its title, what it holds and the `open` state | [Styled](/docs/components/drawer/styled)                                            |
| The Drawer's behavior under a design of your own            | `IDrawerBase`                              | All of the CSS                                | [Headless](/docs/components/drawer/headless)                                        |
| The Drawer's look on markup that isn't an Inkline component | `useDrawerRecipe()` and its parts' recipes | The markup and the behavior                   | [Recipe](/docs/components/drawer/recipe)                                            |
| The Drawer's behavior with a recipe you've changed          | All three                                  | The recipe's options                          | [Use it with `IDrawerBase`](/docs/components/drawer/recipe#use-it-with-idrawerbase) |

Some changes look like they need more than `IDrawer`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
