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

Add `ISplitter`, from `./styled`, which `npx inkline add splitter` copies into your project, and its base, `ISplitterBase`, from `.`, as the Open Components Splitter does. People give more room to one of two panels by dragging the handle, with the arrow keys, or with two buttons that a press on the handle shows. Fill the `start` and `end` slots, and pass a `label` that says what the handle sizes. Set `orientation` to `vertical` for one panel over the other, and `min`, `max` and `step`, in percent, for how far it goes. `foldable` names a panel people can fold with `Enter` or by dragging past its limit, and it comes back at its size. Bind `value` and `folded` when your code needs them, and save the size on `commit`, which fires once for each change by people. Set `locale` and `labels` for another language. Under 30rem wide, side by side panels stack and the handle goes. It takes a `color`, and one class that sets its `--splitter--` tokens restyles it. On Astro, which runs no script in the page, both panels show at the size you pass, with no handle. Each package also exports the type `SplitterLabels`. In `@inkline/theme`, `useSplitterRecipe()` styles it.
