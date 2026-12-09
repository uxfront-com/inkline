---
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
---

feat(components): remove IInput's type="textarea", prefix, suffix and invalid

Remove the names `IInput` had before the Open Components standard. `type` now takes only the text
types, `"text"`, `"email"`, `"password"`, `"search"`, `"tel"` and `"url"`, so `type="textarea"` is a
type error, and the `IInputTextareaBase` headless part is gone. The `prefix` and `suffix` slots and
the `invalid` prop are gone too. `ariaInvalid` already set `aria-invalid="true"` and the error
border, and it now also sets the recipe's `invalid` axis on the root, so an invalid field looks the
same as before.

**Breaking:** change each one to its replacement, shown here in React:

- `<IInput type="textarea" />` becomes `<ITextarea />`, which adds rows, a count and growing with
  its text. The headless `IInputTextareaBase` becomes `ITextareaBase` around an
  `ITextareaControlBase`.
- `prefix` becomes `leading`, and `suffix` becomes `trailing`, which fill the same parts:
  `<IInput prefix={<>$</>} suffix={<>USD</>} />` becomes
  `<IInput leading={<>$</>} trailing={<>USD</>} />`. Solid takes the same props. In Vue, Svelte and Astro, rename the slot, like `<template #leading>`
  in Vue. In Qwik, `prefix$` becomes `leading$`, and `suffix$` becomes `trailing$`.
- `invalid` becomes `ariaInvalid`: `<IInput invalid />` becomes `<IInput ariaInvalid />`. Link the
  error message with `ariaDescribedby`.
