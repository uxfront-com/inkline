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

Add `IToolbar` and `IToolbarSeparator`, from `./styled`, which `npx inkline add toolbar` copies into your project, and their bases, `IToolbarBase` and `IToolbarSeparatorBase`, from `.`, as the Open Components Toolbar does. Until now, an app that put its tools in a bar wrote the keys itself. People go into the Toolbar with one `Tab` and out with the next, move between the tools with the arrow keys, `Home` and `End`, and come back to the last one they used. Moving past a Toggle Group, a Dropdown Menu or a Select picks nothing and opens nothing, and `Space` or `Enter` picks. Put the tools in as they are, name the bar with `label` or `ariaLabelledby`, and set `orientation="vertical"` for a column, which moves with the up and down arrows. Tools that don't fit wrap onto more rows. A text field or a slider needs the arrow keys for itself, so it goes beside the Toolbar or in a Popover, and one that's inside anyway keeps its keys and warns in development. Before the script runs, and on Astro, it's a named group where `Tab` reaches every tool. In `@inkline/theme`, `useToolbarRecipe()` styles it, with the standard's three `--toolbar--` tokens for the gap and the separators.
