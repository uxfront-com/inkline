---
"@inkline-pro/react": minor
"@inkline-pro/vue": minor
"@inkline-pro/svelte": minor
"@inkline-pro/solid": minor
"@inkline-pro/angular": minor
"@inkline-pro/qwik": minor
"@inkline-pro/astro": minor
---

Replace the `count` prop of `IDataTableRootBase` with `view`, the page that `viewOf()` gives you. Before, a look of your own had to take the number out of the view and pass it alone, and a frame that got none told screen readers nothing after a search. Now the frame takes the whole view and reads the number itself, so a search is always announced. `IDataTable` and `IDataTableBase` have the same props as before.

**Breaking:** if you render `IDataTableRootBase` yourself, pass `view={view}` in place of `count={view.count}`, where `view` is what `viewOf()` returned. A styled Data Table you copied before passes `count` too, so make the same change in its `IDataTable` file, or copy it again with `npx inkline add data-table --overwrite`, which replaces your edits.
