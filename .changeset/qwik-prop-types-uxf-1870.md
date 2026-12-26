---
"@inkline/qwik": patch
---

Fix the props' types of the Qwik components, which held `Omit<any, …>`. In a project with `ICommandPalette` or `IDrawer` copied in by `npx inkline add`, `tsc` rejected every prop you passed, because of `ICommandPaletteBase` and `IDrawerBase`, from `.`. The components from `./styled` had the opposite fault: TypeScript let any prop through. Both kinds now have their real props, so TypeScript accepts the ones that exist, and reports one that doesn't or that has the wrong type.
