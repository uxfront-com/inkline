---
title: Date Picker
description: Inkline's Date Picker in three pieces, the headless behavior, the recipes' look and the styled field, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A date picker lets people type a date or pick it from a calendar, like a delivery day, a hotel
stay or a report period. Many take one format and clear the field when people write another, or
turn February 30 into March 2 and say nothing. Inkline's Date Picker reads a date the way people
write it, says it back in words and leaves the text alone when it can't read it. A form sends the
date as `2026-12-23`.

It's written once and compiled to all seven frameworks, with the same props in each. On Astro it's
the browser's own date field in Inkline's look.

The Date Picker comes in three pieces, and each one has a page in this section. The headless Date
Picker is its behavior, the Date Picker recipe is its look and the styled Date Picker is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Date Picker with the two dates of a stay. Type in either one, or press the
button for the calendar:

::inkline-example{example="date-picker/DatePickerRange" title="A stay, typed or picked" :height="542" :height-narrow="605"}
::

## At a glance

| Aspect              | Date Picker                                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Component           | [`IDatePicker`](/docs/components/date-picker/styled), copied into your project                                         |
| Headless            | [`IDatePickerBase`](/docs/components/date-picker/headless), from your framework's package                              |
| Recipes             | [`useDatePickerRecipe()` and `useDatePickerFieldRecipe()`](/docs/components/date-picker/recipe), from `@inkline/theme` |
| Element             | A text `<input>` for each date, a `<button>` that opens the calendar and a line that says the date in words            |
| Value               | A date as `YYYY-MM-DD`, or `{ start, end }` with `range`                                                               |
| Calendar            | The [Calendar](/docs/components/calendar), in a [Popover](/docs/components/popover)                                    |
| Colors and variants | `light`, `dark` and `neutral`, the default, each as `default`, `soft` or `ghost`                                       |
| Sizes               | `xs`, `sm`, `md`, the default, `lg` and `xl`, the same as the Input's                                                  |
| States              | Wrong, required, read-only and disabled                                                                                |
| Standard            | [Open Components Date Picker](https://opencomponents.dev/docs/components/date-picker)                                  |

## How it fits together

A date picker is two things: what it does and how it looks. Inkline builds each one apart from
the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get the
styled Date Picker:

::component-pieces{headless="IDatePickerBase" recipe="useDatePickerRecipe()" styled="IDatePicker"}
#headless
The text fields, the button, the errors and what the form sends. It reads what people type in each language, and opens a headless Calendar in a headless Popover. It has no styles.

#recipe
The classes of the root, with a look for the button, the labels and the line under the field. `useDatePickerFieldRecipe()` draws the field itself. They have no markup.

#styled
The headless Date Picker with both recipes' classes, and the styled Calendar and Popover in place of the headless ones. It's the one you copy into your project.
::

The styled Date Picker adds only the look, so the two share their props. It has `color` and
`variant` on top, and the headless one has `classes`, a `popup` slot and two more values you can
bind.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Date Picker. The other two are for the cases it doesn't cover:

| You want                                                                            | Use                               | You bring                          | Page                                                                                             |
| ----------------------------------------------------------------------------------- | --------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------ |
| A date in a form, typed or picked                                                   | `IDatePicker`                     | Its label, its name and its limits | [Styled](/docs/components/date-picker/styled)                                                    |
| The behavior under a design of your own, or a popup with more in it than a calendar | `IDatePickerBase`                 | All of the CSS                     | [Headless](/docs/components/date-picker/headless)                                                |
| A field that takes the date in parts, or one with a time in it                      | The field and segment recipes     | The markup and the behavior        | [Recipe](/docs/components/date-picker/recipe#segments-and-separators)                            |
| The behavior with a recipe you've changed                                           | `IDatePickerBase` and the recipes | The recipes' options               | [Use it with `IDatePickerBase`](/docs/components/date-picker/recipe#use-it-with-idatepickerbase) |

Some changes look like they need more than `IDatePicker`, and don't, like other colors or CSS for
one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Some dates are quicker to give another way:

| What people do                                                         | Use                                                                              |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Give a date in a form, by typing or by looking it up                   | The Date Picker                                                                  |
| Give a date they know by heart, like a birthday                        | An `<input type="date">`, with the [Input recipe](/docs/components/input/recipe) |
| Look at a month that stays on the page, like the free days of a rental | The [Calendar](/docs/components/calendar)                                        |
| Pick one of a few dates, like three delivery slots                     | The [Radio Group](/docs/components/radio-group)                                  |

The standard has the reasons, under
[Date picker or something else?](https://opencomponents.dev/docs/components/date-picker/ux#date-picker-or-something-else).
