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

Add `IOtpInput`, from `./styled`, which `npx inkline add otp-input` copies into your project, and its headless parts, `IOtpInputBase` and `IOtpInputControlBase`, from `.`, as the Open Components OTP Input does. It takes a short code in one native text field, drawn over a cell for each character, so paste, autofill, undo and screen readers meet an ordinary `<input>`. `length` takes 4 to 10 characters, `characters` takes `digits` or `letters-and-digits`, and `groupSize` draws a dash between groups that the value never has. A pasted `123-456` goes in as `123456`, digits from other scripts become `0` to `9`, and a whole code replaces what's there. `complete` fires once for each code people put in, after `value` is updated, and it never submits the form. On Astro, which runs no script in the page, the field sends what people typed, spaces and dashes included, so take them out on your server. On Angular, text typed before the page's script runs is lost as it starts. In `@inkline/theme`, `useOtpInputRecipe()` styles it, with the Input's `color` and `variant` and the sizes `sm`, `md` and `lg`. `useOtpRecipe()` and `useOtpCellRecipe()` keep their options, defaults and look.
