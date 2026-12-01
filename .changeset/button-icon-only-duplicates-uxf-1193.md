---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
"@inkline/astro": patch
---

Ship the icon-only Button's styles once. The Button's stylesheet repeated the theme's rules for a square icon-only button and its hidden label, so each rule shipped twice. Now only the theme's rules ship, and an icon-only button looks the same at every size, with its label as its accessible name.
