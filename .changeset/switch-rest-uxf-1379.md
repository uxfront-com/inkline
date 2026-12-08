---
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
---

feat(components): put a consumer's attributes, listeners and ref on the switch's input

`ISwitch` now puts what you pass it and doesn't declare on its `<input>`: attributes like
`aria-labelledby`, `data-*` or `title`, DOM listeners like `onChange`, `onClick` and `onKeyDown`,
and a `ref`, which holds the `<input>`. Your `class` and `style` stay on its `<label>`. Until now,
all of them landed on the `<label>`. Astro renders on the server only, so it places the attributes
and drops the listeners and the `ref`.
