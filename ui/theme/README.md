# @inkline/theme

The Styleframe recipes that style Inkline's components: the button, input, checkbox, dialog and 37 more families, each a `use…Recipe` composable that registers its classes on your Styleframe instance.

The recipes used to ship in `@styleframe/theme` 3.x. Most are the same here, so moving to this package only changes the import. [Moving from `@styleframe/theme`](#moving-from-styleframetheme) lists the ones whose names changed.

## Install

```bash
pnpm add -D @inkline/theme @styleframe/theme @styleframe/core
```

`@styleframe/theme` and `@styleframe/core` are peer dependencies, so your project keeps one Styleframe instance and one set of tokens, utilities and modifiers for the recipes to build on.

## Use a recipe

Call a recipe on your instance, after the presets that define the tokens it reads:

```ts
import { useButtonRecipe } from "@inkline/theme";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { styleframe } from "styleframe";

const s = styleframe();

useDesignTokensPreset(s);
useModifiersPreset(s);
useUtilitiesPreset(s);

export const button = useButtonRecipe(s);
```

Every recipe takes an optional second argument, as it did in `@styleframe/theme`: overrides for its `base`, `variants`, `defaultVariants` and `compoundVariants`, and a `filter` that keeps only some values of an axis, like `useButtonRecipe(s, { filter: { size: ["sm", "md"] } })`.

## Moving from `@styleframe/theme`

Import each recipe from `@inkline/theme` instead, and keep the presets, modifiers and utilities on `@styleframe/theme`:

```diff
-import { useButtonRecipe, useDesignTokensPreset } from "@styleframe/theme";
+import { useDesignTokensPreset } from "@styleframe/theme";
+import { useButtonRecipe } from "@inkline/theme";
```

These recipes have another name here, after the component each one styles:

| In `@styleframe/theme` 3.x    | In `@inkline/theme`                                                                                  |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- |
| `useOtpRecipe()`              | `useOtpInputRowRecipe()`                                                                             |
| `useOtpCellRecipe()`          | `useOtpInputCellRecipe()`                                                                            |
| `useToggleRecipe()`           | `useToggleGroupItemRecipe()`                                                                         |
| `useInputDateRecipe()`        | `useDatePickerFieldRecipe()`                                                                         |
| `useInputDateSegmentRecipe()` | `useDatePickerSegmentRecipe()`                                                                       |
| The six `useCallout…Recipe()` | `useAlertRecipe()`, with a look and options of its own                                               |
| The Toast's                   | `useToasterRecipe()` for the stack and `useToastRecipe()` for each toast, made for Inkline's Toaster |

Writing a recipe of your own stays a Styleframe feature: `recipe()` and `createUseRecipe` come from Styleframe.
