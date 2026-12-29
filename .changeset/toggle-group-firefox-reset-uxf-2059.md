---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
---

Stop a form in Firefox from losing the value of `IToggleGroup` after a press on Reset. The form sent nothing for the group, though it showed its first value as on, and a second Reset left the group as it was. The form now sends what the group shows, and every Reset brings the first value back. The same goes for a group you build from `IToggleGroupBase`, where `formReset` now fires on every Reset. Other browsers work as before.
