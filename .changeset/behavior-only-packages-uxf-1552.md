---
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
---

feat(components): ship the base components from the root, with types and a server render

Each package's root entry, `.`, now holds the base components, like `IButtonBase`, and imports no
stylesheet and no Styleframe. The styled components, like `IButton`, move to `./styled`, and
`./css` stays their stylesheet. Angular and Qwik now ship a `./css` too.

- Every package ships type declarations for `.` and `./styled`, inside the package. Before, only
  Astro's resolved in a project that installs it.
- Svelte and Solid ship a server build of each entry, and `exports` picks it under the same
  conditions as the framework's own runtime. So a base or styled component renders on a server,
  where Svelte threw `effect_orphan` and Solid threw "Client-only API called on the server side".
  The Svelte build is compiled with Svelte 5.59.
- `@styleframe/runtime` stays a dependency, for `./styled`, and no build inlines it.
- `@inkline/angular` lists `@angular/common` 22 as a peer dependency, since the components import
  it.

## Migration

**Breaking:** `./headless` is gone, and `.` no longer exports the styled components.

- `import { IButtonBase } from "@inkline/<framework>/headless"` becomes
  `import { IButtonBase } from "@inkline/<framework>"`.
- `import { IButton } from "@inkline/<framework>"` becomes
  `import { IButton } from "@inkline/<framework>/styled"`.
