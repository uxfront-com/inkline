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

Add `IPopover`, from `./styled`, and `IPopoverBase`, from `.`, which open a small panel of controls beside the button that opens it, as the Open Components Popover does, while the page around it stays in use. A button opens it through `popovertarget`, which takes the Popover's required `id`, so it opens and closes before any script loads, and on Astro, which runs no client code. Its required `title` names it, `placement` is `top`, `bottom`, `start` or `end`, `arrow={false}` takes the arrow off and `closeLabel` names its close button. It moves focus in as it opens and gives it back to the button, flips and scrolls when there's no room, and closes on `Escape`, one layer at a time inside a dialog. `open` is a model, and `close` fires with the reason: `escape`, `outside`, `close-button`, `trigger` or `closed`. `IButton` and `IButtonBase` take `popovertarget` and `popovertargetaction`, which a link leaves out. In `@inkline/theme`, `usePopoverRecipe()` sets a new `popover.width` variable, `15rem`, on an element with the `popover` attribute, which was as wide as its content until now, so set the variable to change it. `usePopoverArrowRecipe()` puts the arrow on the edge that faces the trigger when a script sets `data-side` on the popover. `usePopoverHeaderRecipe()` lays out a title with `data-slot="title"`, and no longer draws a line above the header of a popover in the dark theme.
