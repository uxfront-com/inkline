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

Add `ITooltip`, from `./styled`, and `ITooltipBase`, from `.`, which show a short text beside a control when it has focus or the pointer rests on it, as the Open Components Tooltip does. The Tooltip renders next to its trigger and finds it by the `id` in its required `trigger` prop, so there's no wrapper around your control. It adds its own `id` to the trigger's `aria-describedby`, or stays hidden from screen readers with `type="label"`, when it only repeats the control's name. `label` is its text, `placement` is `top`, `bottom`, `start` or `end`, `delay` is how long the pointer rests before it opens, 500ms by default, and `arrow={false}` takes the arrow off. It opens in the top layer, flips when there's no room, closes on `Escape` and never opens on a tap. Every package but `@inkline/astro` now depends on `@floating-ui/dom`, which places it. On Astro, which runs no client code, the Tooltip renders closed and never opens. In `@inkline/theme`, `useTooltipRecipe()` also hides a tooltip with `data-state="closed"` before it has its `popover` attribute. With reduced motion, a top-layer tooltip now fades in, where it used to show at once. `useTooltipArrowRecipe()` puts the arrow on the edge that faces the trigger when a script sets `data-side` on the tooltip.
