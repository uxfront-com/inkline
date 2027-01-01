# @inkline/shared

## 1.0.0

### Major Changes

- e7fa64b: Add `@inkline/shared`, which holds what a page has one of: the live region components speak through, and the stack of open dialogs. Each `@inkline/<framework>` package depends on it, so your package manager installs it and you import nothing from it. If a project ends up with two versions, both use the same live region, and a dialog still gives focus back to what opened it. `@inkline/shared/config/*` holds the build settings of Inkline's own packages, and can change in any version.
