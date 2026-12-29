---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
---

Keep the calendar of `IDatePicker` and `IDatePickerBase` open after a range's first day, however slowly the page draws. When the page drew the first day late, the calendar could close before people picked the second, or stay open once they had. Now it closes as soon as the range is whole.
