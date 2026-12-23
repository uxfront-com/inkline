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

Add `ITabs`, from `./styled`, which `npx inkline add tabs` copies into your project, and its base, `ITabsBase`, from `.`, as the Open Components Tabs does. People switch between panels of related content, with a press, the arrow keys, `Home` and `End`. Pass it an `id`, a `label` and `tabs`, and draw each panel in the `panel` slot, which gets its `tab`. The `tab` and `leading` slots draw a count or an icon in each tab, and `value` is there to bind when your code needs the open one. Each tab is a link to its panel at `#<id>-<value>`, so people can share it, a link to anything inside a closed panel opens its tab, and so does the browser's find in page where it supports `hidden="until-found"`. A closed panel stays in the page and keeps what people typed. Set `activation` to `manual` for panels that take time to load, and `orientation` to `vertical` for a column of tabs, which moves above its panel when there's no room beside it. On Astro each tab's link still opens its panel, with no arrow keys. In `@inkline/theme`, `useTabsRecipe()` gains the `color` and `variant` axes and the `--tabs--` tokens, which style the parts of `ITabs`. Three recipes also look different on markup of your own. In `useTabsListRecipe()`, triggers that don't fit wrap onto more rows, and in `useTabsTriggerRecipe()` a long label wraps too, where both used to run off the screen. A vertical `line` list draws its rule on the edge that faces the panel in right-to-left languages, where it stayed on the right. A vertical list is as wide as its labels, up to half the row, where long ones wrap. And the open trigger in `pill` and `soft` draws a 2px mark, since its fill alone was too pale to see, `aria-disabled="true"` looks as `disabled` does, and the open trigger keeps its mark in Windows contrast themes.
