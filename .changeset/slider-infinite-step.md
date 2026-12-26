---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
"@inkline/astro": patch
---

Treat a non-finite slider `step` (such as `Infinity`, `-Infinity`, or `NaN`) like an invalid step of `0` by falling back to `1`, and report it in the slider dev warning instead of producing `Infinity`/`NaN` slider math.
