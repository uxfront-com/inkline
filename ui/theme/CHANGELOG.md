# @inkline/theme

## 0.2.0

### Minor Changes

- 21e460f: feat(components): bring the Switch to the Open Components standard
  
  `ISwitch` and `ISwitchControlBase` take two new props. `ariaInvalid` sets `aria-invalid="true"` on
  the native control, so set it while the switch's error message shows, and link the message with
  `ariaDescribedby`. `value` is what the form sends under `name` while the switch is on, and it
  defaults to `on`, as the browser's does.
  
  The Switch shows its size in `data-size` on its `<label>`, and marks its parts with `data-slot`:
  `control` on the `<input>` and `label` on its text. In development, React, Vue, Svelte, Solid and
  Qwik warn in the console when nothing names the switch: no label with text, no `ariaLabel` and no
  `aria-labelledby`. Angular's package doesn't warn yet, and Astro can't, since it runs no client
  code.
  
  `useSwitchRecipe()` and `useSwitchFieldRecipe()` in `@inkline/theme` take two new sizes, `xs` and
  `xl`, so the Switch has the same five sizes as the Button. `xs` draws a 28 × 16px track and `xl` a
  52 × 28px one, at 16px text, and `md` stays the default.

## 0.1.0

### Minor Changes

- 04affe2: feat(theme): add `@inkline/theme` with the component recipes
  
  The package holds the component recipes that used to ship in `@styleframe/theme` 3.x, like `useButtonRecipe` and `useInputRecipe`, with the same names, options and defaults. It peers on `@styleframe/theme` and `@styleframe/core`, so a project keeps one Styleframe instance. To move, import each recipe from `@inkline/theme` and keep the presets, modifiers and utilities on `@styleframe/theme`.

### Patch Changes

- ecffb73: Link each package to its source in `uxfront-com/inkline`, so npm shows the repository and can attach a provenance attestation to every release.
