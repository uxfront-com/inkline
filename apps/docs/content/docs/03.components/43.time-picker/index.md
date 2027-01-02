---
title: Time Picker
description: Inkline's Time Picker in three pieces, the headless behavior, the recipe's look and the styled field, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A time picker lets people type a time or pick it from a list, like a meeting, a pickup or the start of a
shift. Many take one format and turn 9:75 into 10:15 without a word, or hide the times that are taken and
leave people to wonder why.

Inkline's Time Picker reads a time the way people write it and says it back in words, like "9:30 at night", so a
wrong AM or PM is hard to miss. A taken time stays in the list with its reason, and a form sends the time as `21:30`
in every language.

It's written once and compiled to all seven frameworks, with the same props in each. On Astro it's
the browser's own time field in Inkline's look.

The Time Picker comes in three pieces, and each one has a page in this section. The headless Time
Picker is its behavior, the Time Picker recipe is its look and the styled Time Picker is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Time Picker with two taken times in its list. Type `10:15`, or press the button for the
times:

::inkline-example{example="time-picker/TimePickerLimits" title="A pickup time with taken times" :height="451"}
::

## At a glance

| Aspect              | Time Picker                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Component           | [`ITimePicker`](/docs/components/time-picker/styled), copied into your project                                              |
| Headless            | [`ITimePickerBase`](/docs/components/time-picker/headless), from your framework's package                                   |
| Recipes             | [`useTimePickerRecipe()`](/docs/components/time-picker/recipe), with the Select's and the Combobox's, from `@inkline/theme` |
| Element             | A text `<input>`, a `<button>` that shows the times, their list and a line that says the time in words                      |
| Value               | A time of day as `HH:mm`, with no date and no time zone                                                                     |
| Keyboard            | The arrow keys, `Page Up`, `Page Down`, `Enter`, `Tab` and `Escape`                                                         |
| Colors and variants | `light`, `dark` and `neutral`, the default, each as `default`, `soft` or `ghost`                                            |
| Sizes               | `xs`, `sm`, `md`, the default, `lg` and `xl`, the same as the Input's                                                       |
| States              | Wrong, required, read-only and disabled                                                                                     |
| Standard            | [Open Components Time Picker](https://opencomponents.dev/docs/components/time-picker)                                       |

## How it fits together

A time picker is two things: what it does and how it looks. Inkline builds each one apart from
the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get the
styled Time Picker:

::component-pieces{headless="ITimePickerBase" recipe="useTimePickerRecipe()" styled="ITimePicker"}
#headless
The text field, the list and its keys, the errors and what the form sends. It reads what people type in each language. It has no styles.

#recipe
The classes of the root, with a look for the line under the field and the taken times. `useSelectRecipe()` and `useComboboxRecipe()` draw the field and its list. They have no markup.

#styled
The headless Time Picker with the classes of all three recipes. It's the one you copy into your project.
::

The styled Time Picker adds only the look, so the two share their props. It has `color` and
`variant` on top, and the headless one has `classes`, for the class of the part around the input, the button and the
list.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Time Picker. The other two are for the cases it doesn't cover:

| You want                                        | Use                               | You bring                          | Page                                                                                             |
| ----------------------------------------------- | --------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------ |
| A time in a form, typed or picked               | `ITimePicker`                     | Its label, its name and its limits | [Styled](/docs/components/time-picker/styled)                                                    |
| The behavior under a design of your own         | `ITimePickerBase`                 | All of the CSS                     | [Headless](/docs/components/time-picker/headless)                                                |
| Inkline's look on a time field you already have | The recipes                       | The markup and the behavior        | [Recipe](/docs/components/time-picker/recipe)                                                    |
| The behavior with a recipe you've changed       | `ITimePickerBase` and the recipes | The recipes' options               | [Use it with `ITimePickerBase`](/docs/components/time-picker/recipe#use-it-with-itimepickerbase) |

Some changes look like they need more than `ITimePicker`, and don't, like other colors or CSS for
one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Some times are quicker to give another way, since a list only slows down people who already know the time or have
three slots to pick from:

| What people do                                        | Use                                                                                      |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Choose a time for a meeting, a pickup or a reminder   | The Time Picker                                                                          |
| Give a time they already know, like when a train left | An `<input type="time">`, with the [Input recipe](/docs/components/input/recipe)         |
| Pick one of a few open slots                          | The [Radio Group](/docs/components/radio-group) or the [Select](/docs/components/select) |
| Say how long something takes, like 1 hour 30          | Two [Number Inputs](/docs/components/number-input), for the hours and the minutes        |

The standard has the reasons, under
[Time Picker or something else?](https://opencomponents.dev/docs/components/time-picker/ux#time-picker-or-something-else).
