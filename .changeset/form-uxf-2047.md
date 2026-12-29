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

Add `IForm`, from `./styled`, which `npx inkline add form` copies into your project, and its base, `IFormBase`, from `.`, as the Open Components Form does. Until now, you put a form's errors together by hand, one Field at a time, and moved focus yourself. Give each control a `name`, check the values in your `submit` listener and pass what's wrong as `errors`, each with the control's `name` and a `message`. After a failed submit, an Alert at the top lists them, takes focus and links to each control. Set `summary` to `false` in a form of one or two fields, and focus goes to the first wrong one instead. `check` tells you which control to check again as people leave it, and an error you take out of `errors` leaves the list too. Set `loading` while a submit is on its way, and a second one is dropped. `status` says what happened when people stay on the page. `size` sets the space between fields, and `heading`, `headingLevel` and `errorLabel` set the summary's words and its level. The type `FormError` is exported from `.`. `@inkline/theme` has the recipe, `useFormRecipe()`. On Astro, which runs no code in the page, the server sends the page back with the errors, and the summary and its links work, but nothing moves focus or stops a second submit. On Solid, a Field that shows or clears an error draws its control again, so focus is lost, and so is any value you don't bind. A reset after that goes back to what people had typed by then.
