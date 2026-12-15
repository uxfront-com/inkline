---
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
---

Add each styled component as a registry item, in shadcn's format, so you can install its code into your project and change it. Each package now ships the items and exports them as `./registry/*`: with `@inkline/vue` installed, `npx shadcn@4 add ./node_modules/@inkline/vue/dist/registry/button.json` writes the styled Button, the Spinner it shows and their recipe files to `src/inkline/`. The base components still come from the package, and your project needs Styleframe set up.
