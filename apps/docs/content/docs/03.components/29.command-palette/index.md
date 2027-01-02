---
title: Command Palette
description: The Command Palette in three pieces, the headless behavior, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Overlays
---

A command palette lets people run any command in an app from the keyboard. They press a
shortcut, type a few letters of what they want, like "arch" for "Archive project", and press
`Enter`.

Inkline's Command Palette is a dialog with a text field and a list of commands. It opens
from anywhere on the page, puts the best match first, and gives focus back before the
command runs. A command can open a second step, like a list of people to assign a task to.
It's written once and compiled to all seven frameworks, with the same props in each.

The Command Palette comes in three pieces, and each one has a page in this section. The
headless Command Palette is its behavior, the Command Palette recipe is its look, on top of
the Dialog's, and the styled Command Palette is all of it together. This page shows how they
fit, and helps you pick the one you need.

Here's the styled Command Palette. Press its button, type a few letters and press `Enter`:

::inkline-example{example="command-palette/CommandPalettePlayground" title="An app's commands, with icons and shortcuts" :height="512"}
::

## At a glance

| Aspect   | Command Palette                                                                                                                                                                  |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`ICommandPalette`](/docs/components/command-palette/styled), which you copy into your project                                                                                   |
| Headless | [`ICommandPaletteBase`](/docs/components/command-palette/headless), from `@inkline/<framework>`                                                                                  |
| Recipe   | [`useCommandPaletteRecipe()`](/docs/components/command-palette/recipe), from `@inkline/theme`, over [`useDialogRecipe()`](/docs/components/dialog/recipe)                        |
| Commands | An array of commands and groups. Each command can have other words that find it, a shortcut to show and a second step                                                            |
| Element  | A modal `<dialog>` that holds an `<input role="combobox">` and a `<div role="listbox">`                                                                                          |
| Keyboard | `⌘K` or `Ctrl+K` opens it, typing finds a command, the arrow keys move through the list, `Enter` runs the command, and `Escape` clears the text, goes back or closes the palette |
| Variants | `solid`, the default, `soft` and `subtle`                                                                                                                                        |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                                                       |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                                                                                |
| States   | Closed and open, and loading while commands are on their way                                                                                                                     |
| Standard | [Open Components Command Palette](https://opencomponents.dev/docs/components/command-palette)                                                                                    |

## How it fits together

A command palette is two things: what it does and how it looks. Inkline builds each one
apart from the other.

What it does is a headless component, on top of the headless
[Dialog](/docs/components/dialog/headless), with the text field and the list in its markup.
How it looks is two [Styleframe recipes](https://styleframe.dev/docs/api/recipes). The
Dialog's draws the panel, its title and its backdrop, and the Command Palette's adds what a
Dialog doesn't have. Put them together and you get the styled Command Palette:

::component-pieces{headless="ICommandPaletteBase" recipe="useCommandPaletteRecipe()" styled="ICommandPalette"}
#headless
The dialog, the text field, the search, the keys, the second steps and the shortcut that opens it. It has no classes.

#recipe
The text field, the list, the groups and the highlight, on top of the Dialog recipe's colors, variants and sizes. It has no markup.

#styled
The headless Command Palette with both recipes' classes, and a styled Button to close it and to go back. It's the one you copy into your project.
::

The styled Command Palette renders the headless one and hands it the classes the recipes pick
for your color, variant and size, along with every prop you pass. It adds two things: the
defaults `neutral`, `solid` and `md`, and a styled [Button](/docs/components/button/styled)
where the headless one draws a headless Button.

Since the panel is the Dialog's, a change to the Dialog's recipe file reaches both. Every
Inkline component is built from these pieces, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Command Palette. The other two are for the cases it doesn't cover:

| You want                                                             | Use                                                 | You bring                           | Page                                                                                                         |
| -------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| A Command Palette that works and looks right as it comes             | `ICommandPalette`                                   | Its commands and what each one does | [Styled](/docs/components/command-palette/styled)                                                            |
| The Command Palette's behavior under a design of your own            | `ICommandPaletteBase`                               | All of the CSS                      | [Headless](/docs/components/command-palette/headless)                                                        |
| The Command Palette's look on markup that isn't an Inkline component | `useDialogRecipe()` and `useCommandPaletteRecipe()` | The markup and the behavior         | [Recipe](/docs/components/command-palette/recipe)                                                            |
| The Command Palette's behavior with a recipe you've changed          | `ICommandPaletteBase` and the recipes               | The recipes' options                | [Use it with `ICommandPaletteBase`](/docs/components/command-palette/recipe#use-it-with-icommandpalettebase) |

Some changes look like they need more than `ICommandPalette`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
