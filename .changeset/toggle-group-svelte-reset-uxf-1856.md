---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
---

Stop a form's Reset button from emptying `IToggleGroup`, `ICombobox` and `ITextarea` in Svelte 5.62 and later. A press on Reset left the Toggle Group with nothing on and the other two with no text, since Svelte now handles a reset later than it did. Each one goes back to its first value again, and so does a group you build from `IToggleGroupBase` with `onformreset={() => (value = "first")}`, so you can remove a `setTimeout` you added there. `IFileUpload` no longer makes Svelte log `state_proxy_equality_mismatch` when you don't bind `files`. Only Svelte showed these problems. The other frameworks share the code, and work as before.
