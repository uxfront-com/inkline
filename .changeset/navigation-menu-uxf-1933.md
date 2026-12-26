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

Add `INavigationMenu`, from `./styled`, which `npx inkline add navigation-menu` copies into your project, and its base, `INavigationMenuBase`, from `.`, as the Open Components Navigation Menu does. It holds a site's main links, and sections that open a panel of more of them with a press, never on hover. Give it `items`, each with a `label` and either an `href` or `items` of its own, and `current`, the `href` of the page people are on, which marks its link with `aria-current="page"` and its section's button with `aria-current="true"`. The base entry also exports the `NavigationMenuItem`, `NavigationMenuLink`, `NavigationMenuGroup` and `NavigationMenuSection` types. Under the width `collapse` names, `md` by default, the list folds behind a Menu button, and `v-model:open` tells you whether it's open. Sections and the folded list open with no script, so every link is in reach on Astro and before your page's script runs. The `item` slot takes your router's link, and `label` and `menuLabel` translate the names people hear. `color` is `light`, `dark` or `neutral`, `variant` is `ghost` or `link`, and `size` is `sm`, `md` or `lg`, like the Nav's. In `@inkline/theme`, `useNavigationMenuRecipe()` is new, with its `--navigation-menu--…` tokens. `useNavRecipe()` and `useNavItemRecipe()` don't change.
