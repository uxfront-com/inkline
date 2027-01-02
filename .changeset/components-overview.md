---
"@inkline/shared": minor
---

Add a drawing of each Inkline component, as an SVG file you can load from `@inkline/shared/drawings/<name>.svg`, like `@inkline/shared/drawings/button.svg`. Before, the drawings were part of Open Components' website, and no package had them. Their colors are in a new stylesheet, `@inkline/shared/drawings.css`, which reads your page's `--ui-*` color tokens, so the drawings follow its light and dark mode, and the system's colors in forced colors mode. Nothing loads them unless you import them, so your app's bundle stays the same.
