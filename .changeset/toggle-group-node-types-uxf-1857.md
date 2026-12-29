---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
---

Stop the `IToggleGroup` that `npx inkline add toggle-group` copies into a React, Vue or Svelte app from failing the type check. An app without Node's types got `Cannot find name 'process'`, from the development warning about an `iconOnly` item with no icon. `IToggleGroupBase` now gives that warning, so the copied file type-checks with nothing to install. If you build on `IToggleGroupBase` and set `data-icon-only` yourself, you now get the warning too.
