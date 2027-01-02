# Authoring components

This guide shows you how to add or change an Inkline component. Every component is a `.uf.tsx` file in [`ui/components/`](../ui/components/), which [Unframework](https://unframework.dev) compiles to all seven frameworks.

You'll see where the files live, how a component is put together and how to test it. For the language, with its props, state, models, slots and events, read [Unframework's documentation](https://unframework.dev/docs). For how the packages are built, read [architecture.md](./architecture.md).

## Where components live

```
ui/components/
├── src/components/<name>/
│   ├── types.ts                           ← the family's props types
│   ├── family.ts                          ← only where needed: what the build scripts can't read from its components
│   ├── headless/I<Name>Base.uf.tsx        ← behaviour, with no styling
│   ├── styled/I<Name>.uf.tsx              ← composes the headless parts, with the recipes
│   ├── styled/I<Name>.styleframe.ts       ← registers the family's Styleframe recipes
│   └── examples/<Example>.example.uf.tsx  ← one per variant, rendered on every target
└── test/<name>/<case>/                    ← one case per component
```

[`ui/components/src/components/badge/`](../ui/components/src/components/badge/) is the pattern to copy.

We split each family into `headless/` and `styled/` on purpose:

- **Headless** components define structure, slots, props, models and events, with no design tokens and no recipe classes. They're the behavior and accessibility a consumer can style their own way.
- **Styled** components compose the headless ones and give each the class its recipe returns.

People who install `@inkline/{react,vue,…}` import the headless components from the package's root, and the styled ones from `/styled`, so they can bring their own look or pick the one we ship.

## A minimal component

A headless badge is a `<span>` with its text in a part of its own. It renders its default slot, or its `label` when the slot is empty. This is its source without the accessible label and the dev warnings:

```tsx [badge/headless/IBadgeBase.uf.tsx]
import { computed, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { BadgeBaseProps } from "../types.ts";

export default function IBadgeBase({ label, color, variant, size }: BadgeBaseProps) {
	const slots = defineSlots<{ default?(): Element; leading?(): Element }>();
	const hasLabel = computed(() => label !== undefined);

	return (
		<span data-color={color} data-variant={variant} data-size={size}>
			{slots.leading ? (
				<span data-slot="leading" aria-hidden="true">
					{slots.leading?.()}
				</span>
			) : null}
			<span data-slot="label">
				{hasLabel.value ? <>{slots.default?.() ?? label}</> : <>{slots.default?.()}</>}
			</span>
		</span>
	);
}
```

The slot gets its fallback only when there's a `label`. On the server, Qwik keeps the fallback of a filled slot in a `<q:template>`, and it refuses that element inside a `<button>`. `hasLabel` is a `computed`, since Solid renders a prop that a condition tests only once.

The styled badge passes its recipe's class to the headless root, where it falls through. Its defaults are the recipe's, so the data attributes show the values in effect:

```tsx [badge/styled/IBadge.uf.tsx]
import { computed, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { badgeRecipe } from "virtual:styleframe";

import IBadgeBase from "../headless/IBadgeBase.uf.tsx";
import type { BadgeProps } from "../types.ts";

export default function IBadge({
	label,
	color = "neutral",
	variant = "solid",
	size = "sm",
}: BadgeProps) {
	const slots = defineSlots<{ default?(): Element; leading?(): Element }>();
	const hasLabel = computed(() => label !== undefined);

	return (
		<IBadgeBase
			class={badgeRecipe({ color, variant, size })}
			color={color}
			variant={variant}
			size={size}
		>
			{{
				default: () =>
					hasLabel.value ? <>{slots.default?.() ?? label}</> : <>{slots.default?.()}</>,
				leading: slots.leading,
			}}
		</IBadgeBase>
	);
}
```

A headless root carries no class when a styled component passes it a recipe, since the recipe's class already includes the component's name.

## Props types

Each family declares its props in its `types.ts`, a plain module every output copies. Vue's compiler can't read a props type from another component's file, so don't export a props type from a `.uf.tsx` file.

A recipe's props come from [`ui/components/src/recipes.ts`](../ui/components/src/recipes.ts), with `Pick`:

```ts [badge/types.ts]
import type { BadgeRecipeProps } from "../../recipes.ts";

export interface BadgeBaseProps extends Pick<BadgeRecipeProps, "color" | "variant" | "size"> {
	label?: string;
	accessibleLabel?: string;
	iconOnly?: boolean;
}

export type BadgeProps = BadgeBaseProps;
```

`src/recipes.ts` is generated. When you change a `*.styleframe.ts` file, write it again with `node scripts/recipes.ts` from `ui/components`, or `pnpm test:recipes` fails.

## Adding a component

1. Create `ui/components/src/components/<name>/` with its `types.ts` if it has props, `headless/`, `styled/` and `examples/`. The build ships a component only from a `styled/` or `headless/` directory.
2. Author the headless parts, then the styled component that composes them, and register its recipes in a `*.styleframe.ts` file. Run `node scripts/recipes.ts`.
3. Add an example for each variant (below), and a test case for each component (below).
4. Run `pnpm build`, `pnpm test:targets` and `pnpm visual` in `ui/components`, and `unframework check` to see every diagnostic.
5. Add the new exports to each framework package's `test/api.json`: run `pnpm run build` from the repository's root, then `pnpm api:update` in `ui/components`, and read the diff.
6. Write the component's docs pages in a folder of its own in `apps/docs/content/docs/03.components/`: an overview, then a page for the styled component, the headless one and the recipe. Give its overview a `category` under `navigation`, the one its Open Components page has, which places it in the sidebar. Draw the component in `ui/shared/drawings/<name>.svg`, as [that package's guide](../ui/shared/AGENTS.md#the-component-drawings) describes, and add its card to the components' Overview, `03.components/index.md`. The website's tests fail without either one. If its recipe has a page in `04.recipes/`, merge that page into the new one in the same PR, and redirect the old URL, as [the docs site's guide](../apps/docs/AGENTS.md#docs-content) describes.
7. Add a changeset for each framework package before you open a PR. See [release-process.md](./release-process.md).

## Examples

An example is a `*.example.uf.tsx` file whose default export takes no props. It renders the component the way a page would, with the props, slots and models it shows written into it, and imports `virtual:styleframe.css`. `pnpm visual` renders every example on every target and compares each with Vue's, and `pnpm dev` shows them all side by side.

Lay an example out with Styleframe's utility classes, like `class="_display:flex _gap:xs"`, never an inline `style`, and `pnpm test:recipes` fails on one. A utility class takes the theme's tokens by name, and the scanner in `ui/shared/config/unframework.ts` finds the classes in every example, so the stylesheet defines each one and the tokens it reads. An inline `style` can read a token the stylesheet never defines, and then silently does nothing. Bare values are token names, like `_gap:xs` or `_color:text-weak`, and a CSS keyword a utility has no token for goes in brackets, like `_align-items:[flex-start]`, as do lengths, like `_max-width:[24rem]`. A class the build can't resolve logs an `unresolved-reference` warning from `[styleframe]`, so read the build's log.

Leave room for what opens beside a control, like a list, a calendar or a panel. A docs page shows the example in a frame only as tall as the example, so without the room it opens squeezed. Put the room under the last control, like `_padding-bottom:[18rem]`. Then open each one in a frame as tall as the example, at a wide and a phone width, with touch on, and check that it shows whole.

The doc comment on the default export gives the family's category, `Components/<Group>/<Family>`, which the preview groups the examples by. The preview takes the title from the file name without the family's name, so `BadgeSizes` is `Sizes`.

```tsx [badge/examples/BadgeSizes.example.uf.tsx]
import "virtual:styleframe.css";
import IBadge from "../styled/IBadge.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * The five sizes, from `xs` to `xl`.
 *
 * @category Components/Feedback/Badge
 */
export default function BadgeSizes() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm">
			{sizes.map((size) => (
				<IBadge key={size} size={size} label="New" />
			))}
		</div>
	);
}
```

### Anatomy examples

Each styled component ships an anatomy example as well, `examples/<Name>Anatomy.example.uf.tsx`. Open Components embeds it as the component's anatomy. It renders the component at `lg` or `xl`, in a state that shows every part, like a Button with an icon on each side.

The parts are the root, each `data-slot` the component renders and the focus ring where the recipe draws one. A piece the recipe paints without an element, like the Radio's dot, is described in the part it's painted on.

The component sits in a stage, a `<div inert>` with `_position:relative` and padding around it for the numbers. `inert` keeps the diagram out of the tab order. Each part gets a marker: a `<span aria-hidden="true" data-anatomy="<n>">` placed over the stage, with a numbered dot and a 1px line that ends on the part.

Draw the dots and the lines with borders as well as fills, in the `text` token. They then show in dark mode and in forced colors mode.

Focusing the control on load would take focus from the page. Draw the focus ring with outline utilities that match the recipe's instead, and name the recipe lines it mirrors in a comment. A root with no border of its own, like a `<label>` or a `<fieldset>`, gets a dashed outline 8px out. That gives its marker an edge to point at.

The doc comment lists the parts one per line, as ` * 1. **Name** — description`, numbered as the markers and before `@category`. Open Components copies that list, so the names and the order live here. `pnpm test:recipes` checks that every styled component has an anatomy example, or a reason in `NO_ANATOMY` in `ui/components/scripts/examples.test.ts`. It also checks that the list and the markers both count from 1 to n.

Font sizes grow with the viewport, and a part's place moves with its lines of text. Set the stage's font size to the component's, and place a marker by a line of text in `em`: a line is `1.5em` tall.

A component mirrors in a right-to-left language, so place everything you draw over it by its start and its end:

- Use `_inset-inline-start`, `_inset-inline-end`, `_margin-inline-start` and `_margin-inline-end`, never `_left`, `_right`, `_margin-left` or `_margin-right`. That goes for the markers, the drawn focus ring and the dashed outlines.
- Draw a vertical line with `_border-inline-start-width`, and leave a bracket's open side to `_border-inline-end-width`.
- A physical side is right only where the part, or the drawing inside it, doesn't mirror. The Spinner's indicator starts at the top right in both directions, so its marker keeps `_left`. The check in a Checkbox doesn't mirror either, but its box does. Put that marker over the box with `_inset-inline-start`, then move it to the check with `_margin-left` and the opposite `_margin-right`. Only one of the two margins applies in each direction.

`pnpm test:recipes` fails on any class in an anatomy example that names a left or a right side, and lists the file and the classes. A marker that needs one goes in `PHYSICAL_MARKERS` in `ui/components/scripts/examples.test.ts`, with its reason. The check reads the source, so it can't tell whether a line ends on its part. Open the example with `dir="rtl"` on the page, at 700px and 320px wide, and compare each marker with the list.

Two Styleframe gaps catch people out here:

- A `+` in a bracket value isn't escaped in the class's selector, and `_top:[calc(1rem_+_2px)]` never matches. Write the sum out, as a difference, or as a margin added to the offset.
- The `_translate-x` and `_translate-y` utilities set a `transform` that reads variables nothing defines. They do nothing, so center a marker with a negative margin of half its dot.

[`ButtonAnatomy`](../ui/components/src/components/button/examples/ButtonAnatomy.example.uf.tsx) is the model to copy.

## Testing

Each component has a case under `ui/components/test/<name>/<case>/`, which `pnpm test:targets` runs on every target with `@unframework.dev/testing`. A case holds:

- One spec, `<case>.test.ts`.
- A harness parent, `<Case>.uf.tsx`, where the component needs a slot filled or a model bound. Never give it a component's file name.
- `case.json`, with the scenarios a server render renders too.
- `__expected__/`, what Vue rendered, which every target must match. `pnpm test:targets --update` writes it, and you review it as code.

A spec checks the component's ARIA tree with `toHaveAriaTree`, axe-core with `toHaveNoAxeViolations`, each documented prop and state, its models and its keyboard paths. Act through `view.user`, and follow every action with `view.expectParity(name)`. Give a test that clicks or types `{ requires: ["interactivity"] }`, since Astro runs no client code. [Unframework's testing page](https://unframework.dev/docs/tooling/testing) covers the API.

## Common gotchas

- **Only a component with one root element takes what it doesn't declare.** A parent's attributes, DOM listeners, `class`, `style` and `ref` fall through to that element. A component whose root is a fragment or several elements gets none of them, so give it a prop for everything it must receive. [Unframework's fallthrough page](https://unframework.dev/docs/components/fallthrough) has the rules.
- **Put a form control's attributes on its control, not its label.** A styled control whose root is a `<label>` around a headless `<input>`, like `ICheckbox` and `ISwitch`, turns fallthrough off, ends its props with a rest and spreads it on the headless control, whose root is the `<input>`. The `<label>` keeps a consumer's `class` and `style`, and every other attribute, DOM listener and `ref` lands on the `<input>`. The rest carries none of the headless control's own props or models, so declare each on the styled component and pass it by name, or Unframework refuses the spread ([On a child component](https://unframework.dev/docs/components/fallthrough#on-a-child-component)). React's target passes a `change` listener through to a component only when its element is a checkbox or a radio, so a test case can't pass one to a text field like `ITextarea`: test that one on the framework packages, as `ui/react/test/consumer-listeners.test.ts` does.

  ```tsx [checkbox/styled/ICheckbox.uf.tsx]
  export default function ICheckbox({ name, size = "md", label, ...rest }: CheckboxProps) {
  	defineOptions({ inheritAttrs: false });
  	const checked = defineModel<boolean>("checked", { default: false });
  	return (
  		<ICheckboxBase class={checkboxRecipe({ size })} data-size={size}>
  			<ICheckboxControlBase
  				{...rest}
  				class={checkboxFieldRecipe({ size })}
  				name={name}
  				v-model:checked={checked.value}
  			/>
  			<span class="checkbox-label" data-slot="label">
  				{label}
  			</span>
  		</ICheckboxBase>
  	);
  }
  ```

- **Form state is a model, not an attribute.** Bind a control's `value` or `checked` with `v-model`, never as an attribute.
- **React fires a checkbox's or a radio's `change` from the click,** before a click handler can cancel it. A read-only control that cancels its click must also put back any value the change writes, as `ICheckboxControlBase` and `IRadioGroup` do.
- **An attribute that may be `undefined` needs a fallback on an `<input>`.** Svelte sets `value` as a property, which writes `""` once it's unset, so Unframework refuses a bound `value` that may be `undefined` (UF1002). Give the prop the browser's own default, as `ISwitchControlBase` gives its `value` `"on"`.
- **Warn the author with `isDev`, in client code.** A check that only helps whoever uses the component, like a control with no accessible name, goes in `if (isDev) { … }`, the whole test of an `if` with no `else`, inside `onMounted` when it reads the DOM. A production build drops it. Astro runs no client code, so it never warns. Put it in the headless base, never in a `styled/` file: `inkline add` copies that file into an app, where `isDev` compiles to `process.env.NODE_ENV` on React, Vue and Svelte and fails the type check without Node's types. `test:recipes` fails on a copied file that reads `process`. `ISwitchControlBase` warns this way, and its case, `test/switch/switch-unlabelled/`, allows the message with `allowConsole` and lists the axe rule the unnamed control breaks in `case.json`. [ADR-0117](https://github.com/uxfront-com/unframework/blob/main/docs/adrs/0117-development-only-code-with-isdev.md) in Unframework has the rules.
- **Take ids from a required prop, never a generated one.** A generated id differs between the server and the client, and between targets. `IRadioGroupBase` builds its legend's, hint's and error's ids from its required `name` (`<name>-legend`, `<name>-hint`, `<name>-error`), so the same props render the same markup everywhere.
- **A recipe's selectors can't use a child combinator between two components.** Angular renders each component inside a host element with `display: contents`, so `.radio > .radio-field` matches no `<input>` there when the `<input>` is another component's root. Use a descendant selector, like `.radio .radio-field`, as the radio recipes do.
- **Default-slot presence doesn't work on Angular and Qwik.** Render a default slot, or give it a fallback, but don't test whether it's filled. A named slot works everywhere.
- **A local with the name of a module's constant can break an app on Qwik.** The Qwik optimizer in an app can move a function that reads the constant next to that local, and then the app throws `<name> is not defined`. Most matching names are harmless. After a build, `pnpm --filter @inkline/qwik test` finds the ones that aren't, and names the component. Rename the constant to something longer, as `keptFiles` is in `file-upload/files.ts`.

`pnpm exec unframework explain <code>` explains a diagnostic.

## See also

- [architecture.md](./architecture.md): how a component becomes seven packages.
- [Unframework's documentation](https://unframework.dev/docs): the language reference.
- [conventions.md](./conventions.md): file naming, tests and commits.
