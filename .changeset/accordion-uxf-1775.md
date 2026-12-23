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

Add `IAccordion` and `IAccordionItem`, from `./styled`, which `npx inkline add accordion` copies into your project, and their bases, `IAccordionBase` and `IAccordionItemBase`, from `.`, as the Open Components Accordion does. Put an `IAccordionItem` inside the Accordion for each section, with its `heading`, or a `headingContent` slot when that's more than text. Each section is the browser's own `<details>`, so it opens with a press, `Enter`, `Space`, find in page or a link into it, before any script loads and on Astro with none. Several sections can be open at once, and a `name` on the Accordion keeps it to one. Bind `open` to follow or set a section, and set `headingLevel`, `3` by default, to fit the page's outline. It takes a `color`, a `variant` and a `size`, and one class that sets its `--accordion--` tokens restyles it. In `@inkline/theme`, `useAccordionItemRecipe()` now styles the parts inside a `<details class="accordion-item">`, and your own Accordion markup changes in three ways. A closed `.accordion-content` is `visibility: hidden`, so its links no longer take focus or reach screen readers. For people who prefer reduced motion, it opens and closes with no height animation. And `.accordion-trigger` aligns its text to `start` rather than `left`, so it follows right-to-left text.
