---
title: Context Menu
description: The Context Menu in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Overlays
---

A context menu lets people act on the thing they right-click, like a file in a list or
a shape on a canvas, without moving over to its button.

Inkline's Context Menu opens where people right-click, or where they hold a finger.
From the keyboard, `Shift+F10` and the Menu key open it beside the thing that has
focus. It holds the [Dropdown Menu](/docs/components/dropdown-menu)'s own items, so
one list of actions works in both.

It's written once and compiled to all seven frameworks, with the same props in each.
On Astro, which runs no client code, it doesn't open, and people get the browser's own
menu.

Nothing on the page says the menu is there, so it's a second way to actions people can
also reach from a button they see.

The Context Menu comes in three pieces, and each one has a page in this section. The
headless Context Menu is its behavior, the Context Menu recipe is its look and the
styled Context Menu is the two together. This page shows how they fit, and helps you
pick the one you need.

Here's the styled Context Menu, on a list of files. Right-click a file, or hold it on
a touch screen:

::inkline-example{example="context-menu/ContextMenuPlayground" title="A right-click menu on files" :height="356"}
::

## At a glance

| Aspect   | Context Menu                                                                                                            |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IContextMenu`](/docs/components/context-menu/styled), which you copy into your project with the Dropdown Menu's items |
| Headless | [`IContextMenuBase`](/docs/components/context-menu/headless), from `@inkline/<framework>`                               |
| Recipe   | [`useContextMenuRecipe()` and those of its parts](/docs/components/context-menu/recipe), from `@inkline/theme`          |
| Items    | The Dropdown Menu's: plain, checkbox and radio items, groups and separators                                             |
| Element  | `<div role="menu" popover="manual">`, anywhere on the page, or inside the Dialog its things are in                      |
| Opens    | A right-click, a touch or pen held for half a second, `Shift+F10` or the Menu key                                       |
| Keyboard | The arrow keys and typing move through it, `Enter` runs an item and `Escape` closes it                                  |
| Colors   | `neutral`, the default, `light` and `dark`                                                                              |
| Variants | `solid`, the default, `soft` and `subtle`                                                                               |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                       |
| States   | Closed and open                                                                                                         |
| Standard | [Open Components Context Menu](https://opencomponents.dev/docs/components/context-menu)                                 |

## How it fits together

A context menu is two things: what it does and how it looks. Inkline builds each one
apart from the other.

What it does is a headless component. It finds the thing people press, opens there and
closes again. How it looks is a set of
[Styleframe recipes](https://styleframe.dev/docs/api/recipes), one for the panel and
one for each kind of row. Put the two together and you get the styled Context Menu:

::component-pieces{headless="IContextMenuBase" recipe="useContextMenuRecipe()" styled="IContextMenu"}
#headless
What opens it, where it goes, where focus goes and what closes it. It has no classes.

#recipe
The classes of every color, variant and size, and the ring on the thing it's open for.
It has no markup.

#styled
The headless Context Menu with the panel's classes. It's the one you copy into your
project.
::

The styled Context Menu renders the headless one and hands it the classes the recipe
picks for your color, variant and size, along with every prop you pass. It adds the
defaults `neutral`, `solid` and `md`.

The items inside are the styled Dropdown Menu's, with the look of the Dropdown Menu's
recipes. They follow the color, variant and size you set on the menu. The recipes for
a Context Menu's own rows are for markup you write yourself.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Context Menu. The other two are for the cases it doesn't
cover:

| You want                                                          | Use                                                   | You bring                              | Page                                                                                                |
| ----------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| A Context Menu that works and looks right as it comes             | `IContextMenu` and the Dropdown Menu's items          | A visible button with the same actions | [Styled](/docs/components/context-menu/styled)                                                      |
| The Context Menu's behavior under a design of your own            | `IContextMenuBase` and the headless items             | All of the CSS                         | [Headless](/docs/components/context-menu/headless)                                                  |
| The Context Menu's look on markup that isn't an Inkline component | `useContextMenuRecipe()` and the recipes of its parts | The markup and the behavior            | [Recipe](/docs/components/context-menu/recipe)                                                      |
| The Context Menu's behavior with recipes you've changed           | All three                                             | The recipes' options                   | [Use it with `IContextMenuBase`](/docs/components/context-menu/recipe#use-it-with-icontextmenubase) |

A Context Menu never stands alone. For the button that has the same actions, use the
[Dropdown Menu](/docs/components/dropdown-menu/styled).

Some changes look like they need more than `IContextMenu`, and don't, like other
colors or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
