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

Add `IConfirmDialog`, from `./styled`, which `npx inkline add confirm-dialog` copies into your project, and its base, `IConfirmDialogBase`, from `.`, as the Open Components Confirm Dialog does. Render one in your app's layout, then ask a question from anywhere with `confirmDialog()`, from every package but Astro's: it takes a `title` and a `confirmLabel`, typed `ConfirmDialogOptions`, and gives `true` once people say yes, and `false` for a no, `Escape` or a question your `signal` takes back. Focus starts on the button that changes nothing, a press on the backdrop answers nothing, and `destructive` draws the other button in the error color. Pass the action as `onConfirm`, and the question stays open while it runs, runs it once however often people press, and says so when it fails, so they can try again. Several questions show one at a time. Afterwards, focus goes back to what asked, or, when that's gone, to where `returnFocus` says or the nearest thing left. On Astro, which runs no script, it never opens, so give the question a page of its own. In `@inkline/theme`, `useConfirmDialogRecipe()` is new.
