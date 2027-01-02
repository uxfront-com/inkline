---
title: Dropdown Menu
description: The Dropdown Menu in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Overlays
---

A dropdown menu lets people pick one of a few actions behind a single button, like
Edit, Duplicate or Delete file, and keeps them out of the way until then.

Inkline's Dropdown Menu opens from a Button before your code loads, and moves focus to its
first item. People move through the items with the arrow keys or by typing, and run
one with `Enter`. It stays in view at the edge of the screen. It's written once and
compiled to all seven frameworks, with the same props in each.

The Dropdown Menu comes in three pieces, and each one has a page in this section.
The headless Dropdown Menu is its behavior, the Dropdown Menu recipe is its look and
the styled Dropdown Menu is the two together. This page shows how they fit, and
helps you pick the one you need.

Here's the styled Dropdown Menu, with icons, shortcuts and a destructive item last.
Press the button to open it:

::inkline-example{example="dropdown-menu/DropdownMenuItems" title="A menu of file actions" :height="440"}
::

## At a glance

| Aspect     | Dropdown Menu                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Styled     | [`IDropdownMenu` and its six parts](/docs/components/dropdown-menu/styled), which you copy into your project                                     |
| Headless   | [`IDropdownMenuBase` and its six parts](/docs/components/dropdown-menu/headless), from `@inkline/<framework>`                                    |
| Recipe     | [`useDropdownMenuRecipe()` and those of its parts](/docs/components/dropdown-menu/recipe), from `@inkline/theme`                                 |
| Parts      | Plain items, checkbox items, radio groups and their radio items, groups and separators                                                           |
| Element    | `<div role="menu" popover="auto">`, right after the button that opens it                                                                         |
| Keyboard   | `Enter`, `Space` or the arrow keys on the button open it, the arrow keys and typing move through it, `Enter` runs an item and `Escape` closes it |
| Placements | `bottom`, the default, `top`, `start` and `end`                                                                                                  |
| Colors     | `neutral`, the default, `light` and `dark`                                                                                                       |
| Variants   | `solid`, the default, `soft` and `subtle`                                                                                                        |
| Sizes      | `sm`, `md`, the default, and `lg`                                                                                                                |
| States     | Closed and open                                                                                                                                  |
| Standard   | [Open Components Dropdown Menu](https://opencomponents.dev/docs/components/dropdown-menu)                                                        |

## How it fits together

A dropdown menu is two things: what it does and how it looks. Inkline builds each
one apart from the other.

What it does is a set of headless components, one for the
menu and one for each kind of part in it. How it looks is a set of
[Styleframe recipes](https://styleframe.dev/docs/api/recipes), one for the panel and
one each for its items, group labels and separators. Put them together and you get
the styled Dropdown Menu:

::component-pieces{headless="IDropdownMenuBase" recipe="useDropdownMenuRecipe()" styled="IDropdownMenu"}
#headless
The menu and its items, where it opens, where focus goes and which keys do what. It has no classes.

#recipe
The classes of every color, variant and size, for the panel and each of its parts. It has no markup.

#styled
The headless Dropdown Menu with the recipe's classes. It's the one you copy into your project.
::

The styled Dropdown Menu renders the headless one and hands it the classes the
recipe picks for your color, variant and size, along with every prop you pass. It
adds two things: the defaults `neutral`, `solid` and `md`, and the same look on every
item, group label and separator inside it, so you set the color, variant and size on
the menu alone.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from
it.

## Which one to use

We recommend the styled Dropdown Menu. The other two are for the cases it doesn't
cover:

| You want                                                           | Use                                                    | You bring                        | Page                                                                                                   |
| ------------------------------------------------------------------ | ------------------------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| A Dropdown Menu that works and looks right as it comes             | `IDropdownMenu` and its parts                          | Its Button and its items' labels | [Styled](/docs/components/dropdown-menu/styled)                                                        |
| The Dropdown Menu's behavior under a design of your own            | `IDropdownMenuBase` and its parts                      | All of the CSS                   | [Headless](/docs/components/dropdown-menu/headless)                                                    |
| The Dropdown Menu's look on markup that isn't an Inkline component | `useDropdownMenuRecipe()` and the recipes of its parts | The markup and the behavior      | [Recipe](/docs/components/dropdown-menu/recipe)                                                        |
| The Dropdown Menu's behavior with recipes you've changed           | All three                                              | The recipes' options             | [Use it with `IDropdownMenuBase`](/docs/components/dropdown-menu/recipe#use-it-with-idropdownmenubase) |

For the same actions on a right-click too, add a
[Context Menu](/docs/components/context-menu), which holds the same items.

Some changes look like they need more than `IDropdownMenu`, and don't, like other
colors or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
