---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
---

Stop `ICarousel` and `ICarouselBase` from losing a quick press of their buttons on a slow page, or while people scroll the page. The list could stop on the wrong slide, and `value` and screen readers could get a slide on the way. Now the list goes on to the slide people asked for, and only that slide is reported, once the list is at rest. When people scroll the list sideways themselves, it stays where they leave it, and the press they interrupted is no longer announced.
