---
"@inkline/astro": patch
---

Ship the recipe functions the styled components call, in `dist/styleframe.js`, and the `_unframework/scopeAttributes` helper `IInputControlBase` imports. Before, a project that installed the package failed to build as soon as it imported from `@inkline/astro` or `@inkline/astro/headless`, since the components imported `virtual:styleframe`, which only Styleframe's Vite plugin serves, and a helper the package didn't include. Now a plain Astro project builds them with no Styleframe plugin, and the class names match `@inkline/astro/css`.
