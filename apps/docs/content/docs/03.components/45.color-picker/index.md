---
title: Color Picker
description: Inkline's Color Picker in three pieces, the headless behavior, the recipes' look and the styled field, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A color picker lets people choose any color, like a brand's, a theme's or a label's. Many leave
people out: a square that only works with a mouse, a color that's never said in words, or a hex
people can't paste.

Inkline's Color Picker is a text field first, so people can type or paste a color, and a button
opens a panel to pick one from. A line under the field says the color in words, like "vibrant blue".

A form sends the color as hex, like `#3b82f6`. The Color Picker is written once and compiled to all
seven frameworks, with the same props in each. On Astro it's the browser's own color field in
Inkline's look, or a text field when it starts empty.

The Color Picker comes in three pieces, and each one has a page in this section. The headless Color
Picker is its behavior, the Color Picker recipe is its look and the styled Color Picker is the two
together, ready to copy into your project. This page shows how they fit, and helps you pick the one
you need.

Here's the styled Color Picker with its panel in the page:

::inkline-example{example="color-picker/ColorPickerInline" title="A theme color, with the panel in the page" :height="440"}
::

## At a glance

| Aspect   | Color Picker                                                                                                                                                                       |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IColorPicker`](/docs/components/color-picker/styled), which you copy into your project                                                                                           |
| Headless | [`IColorPickerBase`](/docs/components/color-picker/headless), and `IColorPickerPanelBase` for its panel, from `@inkline/<framework>`                                               |
| Recipe   | [`useColorPickerFieldRecipe()` and four more](/docs/components/color-picker/recipe), from `@inkline/theme`, with the [Input's recipe](/docs/components/input/recipe) for the field |
| Element  | A button and a text `<input>` in one border, a line under them and a panel                                                                                                         |
| Value    | `#rrggbb`, `#rrggbbaa` with `alpha` when it isn't opaque, or `""` for none                                                                                                         |
| Reads    | Hex, `rgb()`, `hsl()` and `oklch()`                                                                                                                                                |
| Keyboard | The arrow keys move through the square and along the tracks, and `Escape` closes the panel                                                                                         |
| Variants | `default`, the default, `soft` and `ghost`                                                                                                                                         |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                                                         |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`, the same as the Input's                                                                                                              |
| States   | Empty, wrong, required, read-only and disabled                                                                                                                                     |
| Standard | [Open Components Color Picker](https://opencomponents.dev/docs/components/color-picker)                                                                                            |

## How it fits together

A color picker is two things: what it does and how it looks. Inkline builds each one apart from the
other, so what it does is a headless component and how it looks is a set of [Styleframe
recipes](https://styleframe.dev/docs/api/recipes). Put the two together and you get the styled Color
Picker:

::component-pieces{headless="IColorPickerBase" recipe="useColorPickerFieldRecipe()" styled="IColorPicker"}
#headless
The text field, the button, the panel, the color in words and what the form sends. It reads each
format people paste. It has no styles.

#recipe
The classes of the root, the square, the tracks and the thumbs. The Input's recipe draws the field.
They have no markup.

#styled
The headless Color Picker with the recipes' classes, and the styled Popover around its panel. It's
the one you copy into your project.
::

The styled Color Picker adds only the look, so the two share their props. It has `color` and
`variant` on top, and the headless one has `classes`.

Every Inkline component is built this way, and [Component
pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Color Picker. The other two are for the cases it doesn't cover:

| You want                                                          | Use                | You bring                               | Page                                                                                                |
| ----------------------------------------------------------------- | ------------------ | --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| A color in a form, typed or picked                                | `IColorPicker`     | Its label, its name and its first color | [Styled](/docs/components/color-picker/styled)                                                      |
| The Color Picker's behavior under a design of your own            | `IColorPickerBase` | All of the CSS                          | [Headless](/docs/components/color-picker/headless)                                                  |
| The Color Picker's look on markup that isn't an Inkline component | The recipes        | The markup and the behavior             | [Recipe](/docs/components/color-picker/recipe)                                                      |
| The Color Picker's behavior with a recipe you've changed          | Both               | The recipes' options                    | [Use it with `IColorPickerBase`](/docs/components/color-picker/recipe#use-it-with-icolorpickerbase) |

Some changes look like they need more than `IColorPicker`, and don't, like other colors or CSS for
one part of your app. [Component
pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough) lists them.

Some colors need another component:

| What people do                                                     | Use                                                                |
| ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Give any color, like a brand's or a theme's                        | The Color Picker                                                   |
| Start from your own colors and change them                         | The Color Picker, with `swatches`                                  |
| Pick one of a few approved colors                                  | A [Radio Group](/docs/components/radio-group), with a name on each |
| Pick a color that's always there and always opaque, with no script | The browser's own `<input type="color">`                           |

The standard has the reasons, under [Color Picker or something
else?](https://opencomponents.dev/docs/components/color-picker/ux#color-picker-or-something-else).
