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

Add `ICarousel`, from `./styled`, which `npx inkline add carousel` copies into your project, and its base, `ICarouselBase`, from `.`, as the Open Components Carousel does. People go through a few pictures or cards with a swipe, two buttons or the arrow keys, and nothing moves on its own. Pass `slides`, each with a `value` and a `label`, draw each one in the `slide` slot, and name the Carousel with `label`, or with `ariaLabelledby` and a `heading` slot. The count beside the buttons says which slides are in view, and screen readers hear where a press took them. Bind `value` to follow or set the first slide in view. Set `locale` and `labels` for another language, and `previous` and `next` for icons of your own. It takes a `color` and a `size`, and one class that sets its `--carousel--` tokens restyles it, like `--carousel--slide--width` for how wide a slide is. On Astro, which runs no script in the page, the list still scrolls by touch and with the arrow keys, but it has no count and no buttons. Each package also exports the types `CarouselSlide` and `CarouselLabels`. In `@inkline/theme`, `useCarouselRecipe()` styles it.
