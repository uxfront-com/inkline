import {
	defineModel,
	defineSlots,
	isDev,
	nextTick,
	onMounted,
	ref,
	useId,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { toggleGroupRecipe, toggleRecipe } from "virtual:styleframe";

import IToggleGroupBase from "../headless/IToggleGroupBase.uf.tsx";
import IToggleGroupButtonBase from "../headless/IToggleGroupButtonBase.uf.tsx";
import IToggleGroupRadioBase from "../headless/IToggleGroupRadioBase.uf.tsx";
import { show } from "../radios";
import type { ToggleGroupOption, ToggleGroupProps } from "../types.ts";
import { oneOn } from "../value";

/**
 * The styled Toggle Group: two to five short choices whose effect people see at once, like a view or
 * formatting. One is on at a time, as native radios that look like toggles, or any number with
 * `multiple`, as buttons with `aria-pressed`. The keys are the browser's own.
 *
 * Pass `options` and a `label`, and bind `value`: a string, or an array with `multiple`. With one on,
 * its form sends the value under `name`, and a form's reset goes back to the first one. Fill `leading`
 * with an icon for each option, drawn with `currentColor` so it follows the text.
 */
export default function IToggleGroup({
	options,
	multiple = false,
	name,
	label,
	ariaLabelledby,
	ariaDescribedby,
	disabled = false,
	iconOnly = false,
	orientation = "horizontal",
	size = "md",
	color,
	variant,
}: ToggleGroupProps) {
	const value = defineModel<string | Array<string>>("value", { default: "" });
	const slots = defineSlots<{
		/** An icon before an item's label, hidden from assistive technologies. */
		leading?(props: { option: ToggleGroupOption }): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	const id = useId();

	// Every item binds `value` itself. A copy of it for the radios, kept in step by watchers, loses picks
	// on React when what the group changes is slow to draw.
	//
	// The page can refuse a pick by leaving `value` as it was. The browser has turned that radio on by
	// then, so each pick is followed by a look at the value.
	const picks = ref(0);
	watch(
		() => picks.value,
		async () => {
			await nextTick();
			if (root.value) show(root.value, oneOn(value.value));
		},
	);

	// What a form's reset goes back to.
	const first = ref(value.value);
	function reset() {
		value.value = first.value;
	}

	onMounted(() => {
		if (!multiple) {
			root.value?.addEventListener("change", () => {
				picks.value += 1;
			});
		}
		if (isDev) {
			const element = root.value;
			if (
				iconOnly &&
				element?.querySelector('[data-slot="item"]:not(:has([data-slot="leading"] > *))')
			) {
				console.warn(
					"[IToggleGroup] is `iconOnly` and an item has nothing in `leading`, so it looks empty: give each one an icon.",
					element,
				);
			}
		}
	});

	// A component can't switch between a `<label>` and a `<button>`, so there's a list for each.
	return (
		<IToggleGroupBase
			ref={root}
			class={toggleGroupRecipe({ orientation, size })}
			multiple={multiple}
			label={label}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			data-orientation={orientation}
			data-size={size}
			data-icon-only={iconOnly ? "" : undefined}
			onFormReset={() => reset()}
		>
			{multiple ? (
				<>
					{options.map((option) => (
						<IToggleGroupButtonBase
							key={option.value}
							class={toggleRecipe({ color, variant, size })}
							option={option.value}
							disabled={disabled || !!option.disabled}
							v-model:value={value.value}
						>
							{slots.leading ? (
								<span data-slot="leading" aria-hidden="true">
									{slots.leading?.({ option })}
								</span>
							) : null}
							<span data-slot="label">{option.label}</span>
						</IToggleGroupButtonBase>
					))}
				</>
			) : (
				<>
					{options.map((option) => (
						<IToggleGroupRadioBase
							key={option.value}
							class={toggleRecipe({ color, variant, size })}
							option={option.value}
							name={name ?? id}
							disabled={disabled || !!option.disabled}
							v-model:selected={value.value}
						>
							{slots.leading ? (
								<span data-slot="leading" aria-hidden="true">
									{slots.leading?.({ option })}
								</span>
							) : null}
							<span data-slot="label">{option.label}</span>
						</IToggleGroupRadioBase>
					))}
				</>
			)}
		</IToggleGroupBase>
	);
}
