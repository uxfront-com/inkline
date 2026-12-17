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

Add `IDialog`, from `./styled`, and `IDialogBase`, from `.`, which take people's full attention for one task, as the Open Components Dialog does. It's a native `<dialog>` with a fixed order of parts: `title`, the close button and `description`, then the default slot and the `actions` slot. `id` and `title` are required. It opens while `open` is `true`, moves focus inside, keeps the page behind it inert and still, and gives focus back when it closes. It never closes on its own: `close` fires with a reason, `escape`, `close-button`, `backdrop`, `action` or `closed`, and the value of the `<form method="dialog">` button that answered it, and you set `open` to `false`. `role="alertdialog"` is for a confirmation that needs an answer, so it has no close button and ignores a press on the backdrop. `size` is `sm`, `md` or `lg`. On Angular, the event is `ufClose`, and you bind the title as `[title]`. On Astro, which runs no client code, it renders closed, and a script of your own opens it. A Button that starts loading and a Textarea's character count are now announced inside an open dialog, where screen readers heard nothing before. In `@inkline/theme`, the Modal recipes are now the Dialog recipes, made for a native `<dialog>`: `useModalRecipe()` is `useDialogRecipe()`, `useModalHeaderRecipe()` is `useDialogHeaderRecipe()`, `useModalBodyRecipe()` is `useDialogBodyRecipe()` and `useModalFooterRecipe()` is `useDialogFooterRecipe()`, and their classes start with `dialog` in place of `modal`. `useModalOverlayRecipe()` is gone, since `useDialogRecipe()` styles the dialog's own `::backdrop`.
