---
title: Calendar
description: Inkline's Calendar in three pieces, the headless behavior, the recipes' look and the styled component, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A calendar lets people pick a date, or a range of dates, from a grid of days, like a delivery
day, a hotel stay or a report period. Many work only with a mouse, or gray a day out and never
say why. Some save the day before the one people picked, since the date went through a time
zone. Inkline's Calendar has a key for every move, gives a reason for each day people can't
pick and hands you the date as text, like `2026-12-23`.

It's written once and compiled to all seven frameworks, with the same props in each. On Astro it
shows dates, and people pick one with the [Date Picker](/docs/components/date-picker), which is
the browser's own date field there, or with another framework's Calendar.

The Calendar comes in three pieces, and each one has a page in this section. The headless
Calendar is its behavior, the Calendar recipe is its look and the styled Calendar is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Calendar with a stay over two months:

::inkline-example{example="calendar/CalendarRange" title="A stay over two months" :height="410" :height-narrow="721"}
::

## At a glance

| Aspect    | Calendar                                                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------- |
| Component | [`ICalendar`](/docs/components/calendar/styled), copied into your project                                     |
| Headless  | [`ICalendarBase`](/docs/components/calendar/headless), from your framework's package                          |
| Recipe    | [`useCalendarRecipe()` and `useCalendarDayRecipe()`](/docs/components/calendar/recipe), from `@inkline/theme` |
| Element   | A `<div role="group">` around a `<table role="grid">` for each month, with a `<button>` for each day          |
| Value     | A date as `YYYY-MM-DD`, or `{ start, end }` with `range`                                                      |
| Keyboard  | The arrow keys, `Home`, `End`, `PageUp`, `PageDown`, `Enter` and `Space`                                      |
| Variants  | `solid`, the default, `outline`, `soft` and `subtle`                                                          |
| Sizes     | `sm`, `md`, the default, and `lg`                                                                             |
| States    | Today, picked, in range, unavailable, booked, read-only and disabled                                          |
| Standard  | [Open Components Calendar](https://opencomponents.dev/docs/components/calendar)                               |

## How it fits together

A calendar is two things: what it does and how it looks. Inkline builds each one apart from
the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get
the styled Calendar:

::component-pieces{headless="ICalendarBase" recipe="useCalendarRecipe()" styled="ICalendar"}
#headless
The months, the days, the keys and what screen readers hear. It works out ranges, limits and each language's own calendar. It has no classes.

#recipe
The classes of the root, its sizes and its variants, with a look for each part inside. A second recipe, `useCalendarDayRecipe()`, styles the days of markup you write. They have no markup.

#styled
The headless Calendar with the root recipe's classes. It's the one you copy into your project.
::

The styled Calendar adds nothing but those classes, so the two have the same props. The one
exception is `variant`, since it's only about the look.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Calendar. The other two are for the cases it doesn't cover:

| You want                                                          | Use                                       | You bring                   | Page                                                                                      |
| ----------------------------------------------------------------- | ----------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------- |
| A calendar that works and looks right as it comes                 | `ICalendar`                               | Its name and its value      | [Styled](/docs/components/calendar/styled)                                                |
| The Calendar's behavior under a design of your own                | `ICalendarBase`                           | All of the CSS              | [Headless](/docs/components/calendar/headless)                                            |
| Week numbers, a price in each day or a time field beside the days | Both recipes                              | The markup and the behavior | [Recipe](/docs/components/calendar/recipe)                                                |
| The Calendar's behavior with a recipe you've changed              | `ICalendarBase` and `useCalendarRecipe()` | The recipe's options        | [Use it with `ICalendarBase`](/docs/components/calendar/recipe#use-it-with-icalendarbase) |

Some changes look like they need more than `ICalendar`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

A calendar is for dates people look up. Other dates are quicker without one:

| What people do                                       | Use                                                                              |
| ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| Pick a day or a range by looking at the month        | The Calendar                                                                     |
| Give a date in a form, by typing or by looking it up | The [Date Picker](/docs/components/date-picker)                                  |
| Give a date they know by heart, like a birthday      | An `<input type="date">`, with the [Input recipe](/docs/components/input/recipe) |
| Pick one of a few dates, like three delivery slots   | The [Radio Group](/docs/components/radio-group)                                  |

The standard has the reasons, under
[Calendar or something else?](https://opencomponents.dev/docs/components/calendar/ux#calendar-or-something-else).
