---
"@inkline/theme": minor
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
---

Rename five recipes in `@inkline/theme` after the components they style, and remove the older names and the six Callout recipes. The classes, options and styles of the five are the same. The Toggle Group, OTP Input and Date Picker that `npx inkline add` copies now call the new names, so update `@inkline/theme` and your `@inkline/<framework>` package together. **Breaking:** `useOtpRecipe` is now `useOtpInputRowRecipe`, `useOtpCellRecipe` is now `useOtpInputCellRecipe`, `useToggleRecipe` is now `useToggleGroupItemRecipe`, `useInputDateRecipe` is now `useDatePickerFieldRecipe` and `useInputDateSegmentRecipe` is now `useDatePickerSegmentRecipe`, so change each name in your import and where you call it. If you copied one of the three components before, its `*.styleframe.ts` file stops building until you do: `npx inkline diff toggle-group otp-input date-picker` shows the lines, and `npx inkline add toggle-group --overwrite` takes the new files of a component you haven't changed. `useCalloutRecipe`, `useCalloutIconRecipe`, `useCalloutContentRecipe`, `useCalloutTitleRecipe`, `useCalloutDescriptionRecipe` and `useCalloutDismissRecipe` are gone. Use `useAlertRecipe` instead, which has a look and options of its own. The Alert's recipe page maps each Callout part, color and variant to it.
