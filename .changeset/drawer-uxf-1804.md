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

Add `IDrawer`, from `./styled`, which `npx inkline add drawer` copies into your project, and its base, `IDrawerBase`, from `.`, as the Open Components Drawer does. It's a modal Dialog on an edge of the screen, for a task or a set of filters. `side` puts it at the `start`, the `end`, which is the default, the `top` or the `bottom`, and `start` and `end` follow the reading direction. Everything else works as on `IDialog`: `id` and `title` are required, `open` is yours, `close` fires with why people want to leave, the content goes in the default slot and the Buttons in `actions`. `size` sets the width at the `start` and the `end`, and does nothing at the other two edges. It slides in from its edge unless people ask for less motion, slides out where the browser can keep it on top meanwhile, and keeps its content clear of a phone's notch when your page sets `viewport-fit=cover`. On Astro it renders closed, and a button with `commandfor` and `command="show-modal"` opens it. In `@inkline/theme`, `useDrawerRecipe()` gains the sides `start` and `end` beside `left` and `right`, and keeps its other options and its defaults. It also styles a native `<dialog class="drawer">` and the parts inside it by their `data-slot`. If you put the recipe on a `<dialog>` of your own, it's now hidden until it's open, fills its edge with no margin or padding, and dims the page behind it. A drawer on any other element looks the same as before.
