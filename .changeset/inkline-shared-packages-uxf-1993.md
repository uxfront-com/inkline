---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
"@inkline/astro": patch
---

Take the page's live region and its stack of open dialogs from `@inkline/shared`, a new dependency your package manager installs. Each package used to carry a copy of its own, so a page with two of them had two live regions, and a dialog one opened couldn't give focus back through the other. The components, their props and the files `npx inkline add` copies stay the same.
