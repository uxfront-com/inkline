# @inkline/shared

The part of Inkline a whole page shares: one live region, which says to screen readers what a component announces, and one stack of open dialogs, which gives focus back in the right order. It also has a drawing of each component.

Every `@inkline/<framework>` package depends on it, so your package manager installs it for you. You don't need to add it or import it.

If your project ends up with two versions of it, they still share the same live region and the same dialogs.

## Component drawings

The package also has a drawing of each component, as an SVG file named like the component's docs page: `@inkline/shared/drawings/button.svg`. Their colors are in one stylesheet, `@inkline/shared/drawings.css`.

Put the SVG's markup in your page, and load the stylesheet once. In a Vite project, that's:

```ts
import "@inkline/shared/drawings.css";
import button from "@inkline/shared/drawings/button.svg?raw";

document.querySelector("#preview")!.innerHTML = button;
```

A drawing fills the width and the height of the element it's in, and its shape is 2 to 1. It has no name for screen readers, so put it in an element with `aria-hidden="true"`, beside text that names the component.

The stylesheet takes the colors from your page, through the tokens [Nuxt UI](https://ui.nuxt.com) sets. Without Nuxt UI, set them yourself:

| Token                  | What it colors                                |
| ---------------------- | --------------------------------------------- |
| `--ui-primary`         | What's picked, on or pressed first            |
| `--ui-bg`              | A surface, and the marks on the primary color |
| `--ui-bg-accented`     | The marks on a dark surface                   |
| `--ui-bg-inverted`     | A dark surface, and a dimmed page             |
| `--ui-border-accented` | Borders and lines                             |
| `--ui-text-dimmed`     | Text and icons                                |

In forced colors mode, the drawings use the system's colors. An `<img>` can't read your page's tokens, so a drawing in one shows black shapes.

## Build settings

`@inkline/shared/config/*` holds the build settings of Inkline's own packages. They can change in any version, so don't build your project on them.
