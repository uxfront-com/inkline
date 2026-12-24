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

Add `ITable`, from `./styled`, which `npx inkline add table` copies into your project, and its base, `ITableBase`, from `.`, as the Open Components Table does. Give it a `caption`, `columns` and `rows`, each row with an `id`, and it draws a native `<table>` whose first column names each row. A `cell` slot takes anything richer than text, like a Badge or a Button. Set `sortable` on a column and bind `sort`: a press on its header asks for a new order, your app sorts the rows, and screen readers hear the new order once the rows are there. Set `selectable` and bind `selected` to select rows, which stay selected as people turn pages. `loading`, `error` and an empty table each say so in a row and out loud, and the rows already there stay. A table wider than its place scrolls in a region of its own, never the page, and `stickyHeader` and `stickyColumn` keep its headers and names in view. It takes a `color`, a `variant` and a `size`, and one class that sets its `--table--` tokens restyles it. In `@inkline/theme`, `useTableRecipe()` styles the same markup.
