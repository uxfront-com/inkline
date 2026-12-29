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

Add `useContainerRecipe()` and `useGridRecipe()` to `@inkline/theme`, for layouts that follow the Open Components Layout standard on any element. Until now, fitting cards in columns took a long value in brackets, and one long word could still make the page scroll sideways. The Container's `size` sets how wide content gets, and `prose` keeps lines of text comfortable to read. The Grid's `columns` fits as many as there's room for, stops at `2`, `3` or `4`, or puts a narrower column beside a main one with `aside-start` or `aside-end`, with no media query and no script. `columnWidth` and `gap` set the smallest column and the space between items. Long words wrap and wide pictures shrink to fit, and one class of yours that sets a `--layout-container--` or `--layout-grid--` token changes a value. Each framework package's prebuilt stylesheet has both, as the classes `layout-container` and `layout-grid`.
