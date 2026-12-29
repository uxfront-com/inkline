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

Bring `IHamburgerMenu` and `IHamburgerMenuBase` to the Open Components Hamburger Menu. Both take `label`, the button's name, and `showLabel`, which shows that name beside the bars. `ariaLabel` still works, and `label` wins when both are set. A button with no name of its own is now called "Menu", where it was "Toggle menu", since `aria-expanded` already says whether it's open. If your tests look for the old name, look for "Menu", or keep the old one with `label="Toggle menu"`. In development, an empty name logs a warning. A press now focuses the button in Safari too, so focus has somewhere to come back to when the menu closes. `useHamburgerMenuRecipe` in `@inkline/theme` keeps its options and changes what people see. The bars used to disappear in forced colors, like a Windows contrast theme, and now they show. On touch screens every size takes a tap in an area of at least 44 × 44px, with no change to how the button looks. With reduced motion, the bars change shape at once. Under the pointer, the button gets a light background in place of a fade, which used to fade its focus ring too.
