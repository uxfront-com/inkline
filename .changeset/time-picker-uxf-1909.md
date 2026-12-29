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

Add `ITimePicker`, from `./styled`, which `npx inkline add time-picker` copies into your project, and its base, `ITimePickerBase`, from `.`, as the Open Components Time Picker does. People type a time the way their language writes it, or pick it from a list, and a line under the field says it back in words, or what's wrong with it. `value` holds the time as `HH:mm`, and a form sends the same text under `name`. `min`, `max` and `unavailable` close times to typing and picking alike, also past midnight, and a taken time stays in the list with its reason. `interval` sets the minutes between the list's times, `openAt` where it opens, `locale` the clock, the digits and the words for AM and PM, and `labels` the rest of the words. Before the script runs, and always on Astro, it's the browser's own time field, which a form sends too. Each package also exports the `UnavailableTimes` type. In `@inkline/theme`, `useTimePickerRecipe()` is new, and styles what the field's `useSelectRecipe()` and `useComboboxRecipe()` leave out.
