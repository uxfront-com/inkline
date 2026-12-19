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

Add `IToaster`, from `./styled`, and `IToasterBase`, from `.`, with the `toast()` function, which shows a short message like "Changes saved", as the Open Components Toast does. Put one Toaster last in your app's layout, then call `toast(message, { type, id, action })` from anywhere: it returns `{ id, dismiss }`, and `toast`, `ToastOptions`, `ToastType`, `ToastAction` and `ToastHandle` come from the package's root. A toast is announced politely without moving focus, stays at least 6 seconds and longer for longer text, pauses while people point at it, focus it or leave the page, and, with an action or as a `warning` or an `error`, stays until people close it. At most three show, newest first, and `F8` moves focus to the newest. While a modal dialog is open, the stack and its live region move inside it. The Toaster takes `label`, `hotkey`, `max`, `duration`, `closeLabel`, `typeLabels` and `actionHint`, a string with `{action}` in it. On a server, `toast()` stores nothing, so one request's toast never reaches another's page. On Astro, which runs no code in the page, `IToaster` renders the empty, closed stack and the package has no `toast()`: copy the Toaster for React and render it with `client:load`. The page's live region, which a loading Button and a Textarea's count also use, now keeps each message as a node of its own for 5 seconds, so two messages in a row are both heard, and waits 100 ms before it speaks into a region it has just added or moved. In `@inkline/theme`, `useToasterRecipe()` is new, for the stack, and `useToastRecipe()` now styles each toast in a Toaster by its `data-type`, with no `variant`, `size` or `orientation` axis; `useToastIconRecipe()`, `useToastContentRecipe()`, `useToastTitleRecipe()`, `useToastDescriptionRecipe()`, `useToastProgressRecipe()`, `useToastDismissRecipe()` and `toastAccentColorVariants` are gone. **Breaking:** if you styled your own toast markup with the removed recipes or with `useToastRecipe()`'s `variant`, `size` or `orientation`, render an `IToaster` and call `toast()` instead, or keep a copy of the 0.3.0 recipes in your project.
