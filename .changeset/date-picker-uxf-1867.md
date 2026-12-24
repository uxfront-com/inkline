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

Add `IDatePicker`, from `./styled`, which `npx inkline add date-picker` copies into your project, and its base, `IDatePickerBase`, from `.`, as the Open Components Date Picker does. People type a date the way their language writes it, or pick it from a calendar, and a line under the field says it back in words, or what's wrong with it. `value` holds the date as `YYYY-MM-DD`, or `{ start, end }` with `range`, and a form sends the same text under `name`. `min`, `max` and `unavailable` close days to typing and picking alike, and a form can't be sent with a date they refuse. `locale` sets the order, the digits and the months, like Persian ones, and `labels` the words. Before the script runs, and always on Astro, each date is the browser's own date field, which a form sends too. In `@inkline/theme`, `useDatePickerRecipe()` is new and lays the field out, and `useInputDateRecipe()` gains the `xs` and `xl` sizes the other field recipes have. Its three other sizes and its defaults stay the same.
