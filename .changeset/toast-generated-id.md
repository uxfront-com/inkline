---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
"@inkline/astro": patch
---

Fix `toast()` generating an ID a caller had already taken with their own `id`, like `toast("Custom", { id: "toast-1" })` followed by a toast with no `id`. The two toasts shared the ID, so dismissing one closed both. A generated ID now skips any ID already in use.
