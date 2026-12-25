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

Add `ISidebar`, from `./styled`, which `npx inkline add sidebar` copies into your project, and its base, `ISidebarBase`, from `.`, as the Open Components Sidebar does. Pass `items`, each a link, a group of links or a section with a heading, a `label` that names the navigation, and the `href` of the page people are on as `current`. The current link gets a bar, and its group opens. Set `collapsible` to let people fold the sidebar into a rail of icons, where a Tooltip names each one, and fill the `icon` slot. Below 768 pixels, the panel moves into a Drawer behind a "Menu" button, and `drawer` set to `false` keeps it in the page. Bind `collapsed`, `expanded` and `open` when your code needs them. It takes a `color`, a `variant` and a `size`, and `header`, `footer`, `action` and `bar` slots. On Astro, which runs no code in the page, groups still open and close, but nothing folds and "Menu" doesn't open, so set `drawer` to `false` there. The types `SidebarItem`, `SidebarLink`, `SidebarGroup` and `SidebarSection` are exported from `.`. In `@inkline/theme`, the Sidebar recipes change a sidebar you built by hand. A menu button or a sub-menu button with `aria-current` now has a bar at its start. The borders, badges, actions and sub-menus use logical sides, so they mirror in a right-to-left page. On a `<nav>`, the panel recipe also keeps the sidebar in view beside a long page, and puts it above the page below 768 pixels. Any other element keeps its layout.
