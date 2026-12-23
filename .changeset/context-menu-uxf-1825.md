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

Add `IContextMenu`, from `./styled`, which `npx inkline add context-menu` copies into your project, and its base, `IContextMenuBase`, from `.`, as the Open Components Context Menu does. It opens on a right-click, a long press, `Shift+F10` or the Menu key, for the things in your `area` that carry a `data-context-value`, and holds the Dropdown Menu's items. `open` fires with the thing's value before it shows, so its items can change with the thing, and `close` says why it closed. `label` names it, and it takes the recipe's `color`, `variant` and `size`. The browser's own menu still opens on a text field, on selected text and outside the area. On Astro, which runs no script in the page, the browser's own menu opens everywhere, so keep a visible button for each action. In `@inkline/theme`, the Context Menu recipes keep their names, axes and defaults, and two colors change, since they were too faint to read against the panel or a highlighted row. In `useContextMenuItemRecipe()`, the `destructive` text goes from `color.error` to `color.error-600` on a light surface, and from `color.error-400` to `color.error-300` on a dark one. A `dark` item in the light theme and a `light` item in the dark one now take their own surface's text and background, where they took the page's theme's. In `useContextMenuShortcutRecipe()`, the text goes from `color.gray-500` to `color.gray-650` on a light surface, and from `color.gray-400` to `color.gray-300` on a dark one. `useContextMenuRecipe()` also outlines the thing a menu is open for, by its `data-context-open`. The recipes read four more tokens, which the design tokens preset defines: `color.error-300`, `color.error-600`, `color.gray-300` and `color.gray-650`. Without that preset, define them, since the build stops on a token it doesn't know.
