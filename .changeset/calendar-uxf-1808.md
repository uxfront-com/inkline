---
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
"@inkline/theme": minor
---

Add `ICalendar`, from `./styled`, which `npx inkline add calendar` copies into your project, and its base, `ICalendarBase`, from `.`, as the Open Components Calendar does. People pick a date, or the two ends of a range with `range`, with the pointer or the keyboard, and `value` holds it as `YYYY-MM-DD`, or `{ start, end }`, so it never shifts with the time zone. `month` binds the month shown, `months` shows two, and `caption="select"` lets people jump to a month and a year. `min`, `max` and `unavailable` close days, each with a reason people see and hear, and `acrossUnavailable` lets a range run over them. `locale`, `firstDay` and `labels` set its language, its digits, its first day of the week and its own months, like Persian ones. On Astro, which runs no script in the page, it shows its dates and nothing can be picked. In `@inkline/theme`, `useCalendarRecipe()` keeps its options and defaults, gains a `variant` option and styles the parts `ICalendar` renders. Three looks change on markup of your own. Today gets a bar under its number and text that passes contrast in dark mode. The `soft` and `subtle` selections and the days inside a range get a mark with 3:1 against the calendar, and `outline` gets one in dark mode. And a range's corners and the presets' border follow the reading direction. The two recipes read two more tokens, which the design tokens preset defines: `color.primary-300` and `font-size.xs`. Without that preset, define them, since the build stops on a token it doesn't know.
