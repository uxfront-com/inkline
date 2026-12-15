---
"@inkline/angular": patch
---

fix(angular): keep the development warnings for an app's development build

The components' development warnings, like the one for an `ISwitch` with no accessible name, now show in an Angular app's development build, as they do in the other client frameworks. The package's own build used to drop them. A production build still has none of that code.
