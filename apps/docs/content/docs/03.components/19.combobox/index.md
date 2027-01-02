---
title: Combobox
description: The Combobox in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A combobox lets people type to find an option in a list that's too long to scroll, like
a country or a label, and pick one or several. Where you allow it, they can also keep
text of their own.

Inkline's Combobox is a text field with a panel of suggestions under it. Typing narrows
the list and picks nothing on its own, and the arrow keys move through what's left. A
hidden native `<select>` does the form's work, so it submits, resets and asks for a value
as a native control does. It's written once and compiled to all seven frameworks, with
the same props in each.

The Combobox comes in three pieces, and each one has a page in this section. The
headless Combobox is its behavior, the Combobox recipe is its look, on top of the
Select's, and the styled Combobox is all of it together. This page shows how they fit,
and helps you pick the one you need.

Here's the styled Combobox, with an icon for each option, once with one value and once
with several. Type in a field, or press its toggle, to open the panel:

::inkline-example{example="combobox/ComboboxIcons" title="A Combobox with icons, for one value and for several" :height="503"}
::

## At a glance

| Aspect   | Combobox                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Styled   | [`ICombobox`](/docs/components/combobox/styled), which you copy into your project                                                                      |
| Headless | [`IComboboxBase`](/docs/components/combobox/headless), from `@inkline/<framework>`                                                                     |
| Recipe   | [`useComboboxRecipe()`](/docs/components/combobox/recipe), from `@inkline/theme`, beside [`useSelectRecipe()`](/docs/components/select/recipe)         |
| Values   | One, or several with `multiple`, each shown as a [Tag](/docs/components/tag/styled). Text that's no option too, with `allowCustomValue` or `creatable` |
| Element  | A `<div>` that holds a hidden native `<select>`, an `<input role="combobox">`, a toggle `<button>` and a `<div role="listbox" popover="manual">` panel |
| Keyboard | Typing or the arrow keys open it, the arrow keys move through it, `Enter` picks, and `Escape` closes it, then clears the text                          |
| Variants | `default`, the default, `soft` and `ghost`                                                                                                             |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                             |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                                                           |
| States   | Disabled, read-only and invalid, and closed or open                                                                                                    |
| Standard | [Open Components Combobox](https://opencomponents.dev/docs/components/combobox)                                                                        |

## How it fits together

A combobox is two things: what it does and how it looks. Inkline builds each one apart
from the other.

What it does is a headless component, with the text field, the native `<select>` and the
panel in its markup. How it looks is two
[Styleframe recipes](https://styleframe.dev/docs/api/recipes). The Select's draws the
field, the panel and the tags, and the Combobox's adds what a Select doesn't have. Put
them together and you get the styled Combobox:

::component-pieces{headless="IComboboxBase" recipe="useComboboxRecipe()" styled="ICombobox"}
#headless
The text field, the search, the panel and its options, the keys, the tags' removal and the form's work. It has no classes.

#recipe
The text field, the toggle and the text for no results, on top of the Select recipe's colors, variants and sizes. It has no markup.

#styled
The headless Combobox with both recipes' classes, and a styled Tag for each value. It's the one you copy into your project.
::

The styled Combobox renders the headless one and hands it the classes the recipes pick
for your color, variant and size, along with every prop you pass. It adds two things: the
defaults `neutral`, `default` and `md`, and a styled [Tag](/docs/components/tag/styled)
for each value of a multiple Combobox, where the headless one draws a headless Tag.

Since the look is the Select's, one class of yours restyles a Combobox and a
[Select](/docs/components/select) alike. Every Inkline component is built from these
pieces, and [Component pieces](/docs/getting-started/component-pieces) says what follows
from it.

## Which one to use

We recommend the styled Combobox. The other two are for the cases it doesn't cover:

| You want                                                      | Use                                           | You bring                   | Page                                                                                      |
| ------------------------------------------------------------- | --------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------- |
| A Combobox that works and looks right as it comes             | `ICombobox`                                   | Its options and its label   | [Styled](/docs/components/combobox/styled)                                                |
| The Combobox's behavior under a design of your own            | `IComboboxBase`                               | All of the CSS              | [Headless](/docs/components/combobox/headless)                                            |
| The Combobox's look on markup that isn't an Inkline component | `useSelectRecipe()` and `useComboboxRecipe()` | The markup and the behavior | [Recipe](/docs/components/combobox/recipe)                                                |
| The Combobox's behavior with a recipe you've changed          | `IComboboxBase` and the recipes               | The recipes' options        | [Use it with `IComboboxBase`](/docs/components/combobox/recipe#use-it-with-icomboboxbase) |

Some changes look like they need more than `ICombobox`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
