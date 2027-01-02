---
title: Select
description: The Select in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A select lets people pick one option from a list, or several, like a country, a
few labels or a shipping destination, in a field that takes little room until
they open it.

Inkline's Select is a native `<select>` that does the form's work, with a field and
a panel drawn over it that look like the rest of your product. It submits, resets
and asks for a value as a native one does. People move through the panel with the
arrow keys or by typing, and a phone opens its own picker. It's written once and
compiled to all seven frameworks, with the same props in each.

The Select comes in three pieces, and each one has a page in this section. The
headless Select is its behavior, the Select recipe is its look and the styled Select
is the two together. This page shows how they fit, and helps you pick the one you
need.

Here's the styled Select, with an icon for each option, once with one value and once
with several. Press a field to open its panel:

::inkline-example{example="select/SelectIcons" title="A Select with icons, for one value and for several" :height="427"}
::

## At a glance

| Aspect   | Select                                                                                                                      |
| -------- | --------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`ISelect`](/docs/components/select/styled), which you copy into your project                                               |
| Headless | [`ISelectBase`](/docs/components/select/headless), from `@inkline/<framework>`                                              |
| Recipe   | [`useSelectRecipe()`](/docs/components/select/recipe), from `@inkline/theme`                                                |
| Values   | One, or several with `multiple`, each shown as a [Tag](/docs/components/tag/styled)                                         |
| Element  | A `<div>` that holds a native `<select>`, a `<button role="combobox">` and a `<div role="listbox" popover="auto">` panel    |
| Keyboard | `Enter`, `Space` or the arrow keys open it, the arrow keys and typing move through it, `Enter` picks and `Escape` closes it |
| Variants | `default`, the default, `soft` and `ghost`                                                                                  |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                  |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                                |
| States   | Disabled, read-only and invalid, and closed or open                                                                         |
| Standard | [Open Components Select](https://opencomponents.dev/docs/components/select)                                                 |

## How it fits together

A select is two things: what it does and how it looks. Inkline builds each one apart
from the other.

What it does is a headless component, with the native `<select>`, the button and the
panel in its markup. How it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes), one for the field and
every part inside it. Put them together and you get the styled Select:

::component-pieces{headless="ISelectBase" recipe="useSelectRecipe()" styled="ISelect"}
#headless
The native select, the field, the panel and its options, the keys, the tags' removal and the form's work. It has no classes.

#recipe
The classes of every color, variant and size, with each part styled through the `--select--` tokens. It has no markup.

#styled
The headless Select with the recipe's classes, and a styled Tag for each value. It's the one you copy into your project.
::

The styled Select renders the headless one and hands it the classes the recipe picks
for your color, variant and size, along with every prop you pass. It adds two things:
the defaults `neutral`, `default` and `md`, and a styled
[Tag](/docs/components/tag/styled) for each value of a multiple Select, where the
headless one draws a headless Tag.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from
it.

## Which one to use

We recommend the styled Select. The other two are for the cases it doesn't cover:

| You want                                                    | Use                          | You bring                   | Page                                                                                |
| ----------------------------------------------------------- | ---------------------------- | --------------------------- | ----------------------------------------------------------------------------------- |
| A Select that works and looks right as it comes             | `ISelect`                    | Its options and its label   | [Styled](/docs/components/select/styled)                                            |
| The Select's behavior under a design of your own            | `ISelectBase`                | All of the CSS              | [Headless](/docs/components/select/headless)                                        |
| The Select's look on markup that isn't an Inkline component | `useSelectRecipe()`          | The markup and the behavior | [Recipe](/docs/components/select/recipe)                                            |
| The Select's behavior with a recipe you've changed          | `ISelectBase` and the recipe | The recipe's options        | [Use it with `ISelectBase`](/docs/components/select/recipe#use-it-with-iselectbase) |

Some changes look like they need more than `ISelect`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
