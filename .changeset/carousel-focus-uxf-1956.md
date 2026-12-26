---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
---

Stop `ICarousel` and `ICarouselBase` from leaving a slide cut off when people press `Tab` quickly. When focus moved into a slide while the list was still scrolling, the list could stop between two slides and stay there. Now it goes on until the whole slide is in view, unless people scroll the list themselves.
