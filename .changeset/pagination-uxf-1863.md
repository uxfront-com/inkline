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

Add `IPagination`, from `./styled`, which `npx inkline add pagination` copies into your project, and its bases, `IPaginationBase`, `IPaginationButtonBase` and `IPaginationLinkBase`, from `.`, as the Open Components Pagination does. It moves people through a long list a page at a time. Bind `page` and give it `pages`, or `hasNext` when nobody knows how many there are. With an `href` like `"/orders?page={page}"` every page is a link that works before any script runs, and without one it's a button that changes `page` in place. Previous and Next stay in place and keep their focus on the first and the last page, and screen readers hear each page people press. `siblings` sets how many pages show on each side, `color`, `variant` and `size` its look, and `label`, `previousLabel`, `nextLabel`, `pageLabel` and `changedLabel` every word it says. On Astro, use `href`, since the buttons need a script. In `@inkline/theme`, two things about `usePaginationItemRecipe()` change for markup of your own. The current page, `active`, now has its colors swapped in every color and variant, where only its font weight changed before. A `disabled` item takes clicks again, so its cursor shows, and a link that keeps its `href` can now be followed: take the `href` off a disabled link. Every item also has a least width for each `size`, and is at least 44px each way on a touch screen, so the row stays steady from page to page.
