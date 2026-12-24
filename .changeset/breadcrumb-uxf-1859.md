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

Add `IBreadcrumb`, from `./styled`, which `npx inkline add breadcrumb` copies into your project, and its base, `IBreadcrumbBase`, from `.`, as the Open Components Breadcrumb does. It shows where a page sits in your site, as a trail of Links from the top down. Give it `items`, each with a `label` and an `href`, and the last one is the current page: it's still a link, in heavier text, with `aria-current="page"`. The base entry also exports the `BreadcrumbItem` type. A trail that doesn't fit wraps, with no name cut off, and `maxItems` collapses the middle of a very deep one behind a "…" button that opens it in place, with no script, so it works on Astro too. The `item` slot takes your router's link or an icon, and `separator` takes the place of the chevron, which screen readers skip and right-to-left pages mirror. `label` and `moreLabel` translate the names people hear, `size` is `sm`, `md` or `lg`, and `color` is `primary` or `neutral`. In `@inkline/theme`, `useBreadcrumbRecipe()` keeps its options, its defaults and its `.breadcrumb-separator`, and gains nine `--breadcrumb--…` tokens and the styles for the component's parts. They reach only a `data-slot="list"` element straight inside `.breadcrumb`, so a trail with your own markup looks the same as before.
