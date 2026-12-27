# @inkline/shared

The part of Inkline a whole page shares: one live region, which says to screen readers what a component announces, and one stack of open dialogs, which gives focus back in the right order.

Every `@inkline/<framework>` package depends on it, so your package manager installs it for you. You don't need to add it or import it.

If your project ends up with two versions of it, they still share the same live region and the same dialogs.

`@inkline/shared/config/*` holds the build settings of Inkline's own repositories. They can change in any version, so don't build your project on them.
