import { computed, defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { colorPickerFieldRecipe } from "virtual:styleframe";

import IPopover from "../../popover/styled/IPopover.uf.tsx";
import IColorPickerBase from "../headless/IColorPickerBase.uf.tsx";
import IColorPickerPanelBase from "../headless/IColorPickerPanelBase.uf.tsx";
import { labelsFor } from "../state";
import type { ColorPickerProps } from "../types.ts";
import { fieldClasses, panelClasses } from "./classes";

/**
 * The styled Color Picker: the headless Color Picker with the theme's recipes and an `IPopover`. People
 * type or paste a color as hex, `rgb()`, `hsl()` or `oklch()`, or pick one from the panel, and a line
 * under the field says the color in words, or what's wrong with it.
 *
 * `value` binds the color as `#rrggbb`, or `#rrggbbaa` with `alpha` when it isn't opaque, and a form
 * sends the same text under `name`. Text that isn't a color stays in the field with its error, and
 * `value` keeps the last color. Every attribute the Color Picker doesn't declare, its `class` and
 * `style` included, lands on the root, which mirrors `size` and `inline` as `data-size` and
 * `data-inline`.
 */
export default function IColorPicker({
	id,
	name,
	form,
	alpha = false,
	inline = false,
	swatches = [],
	eyedropper = true,
	locale = "en-US",
	required = false,
	disabled = false,
	readonly = false,
	color,
	variant,
	size = "md",
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid = false,
	labels,
}: ColorPickerProps) {
	/** The color as `#rrggbb`, or `#rrggbbaa` with `alpha` when it isn't opaque. It's `""` for none. */
	const value = defineModel<string>("value", { default: "" });
	const emit = defineEmits<{
		/** Once at the end of a change, with the color: a drag, a key, a typed color, a swatch or a pick from the screen. Save on this one. */
		commit: [value: string];
	}>();
	const slots = defineSlots<{
		/** The icon in the eyedropper's button. */
		icon?(): Element;
	}>();
	const words = computed(() => labelsFor(labels));

	return (
		<IColorPickerBase
			class={colorPickerFieldRecipe({ size })}
			classes={fieldClasses({ color, variant, size })}
			id={id}
			name={name}
			form={form}
			alpha={alpha}
			inline={inline}
			swatches={swatches}
			locale={locale}
			required={required}
			disabled={disabled}
			readonly={readonly}
			size={size}
			ariaLabel={ariaLabel}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			ariaInvalid={ariaInvalid}
			labels={labels}
			v-model:value={value.value}
			onCommit={(next: string) => emit("commit", next)}
		>
			{{
				popup: () => (
					<>
						{inline ? (
							<IColorPickerPanelBase
								id={id}
								classes={panelClasses(size)}
								alpha={alpha}
								swatches={swatches}
								eyedropper={eyedropper}
								locale={locale}
								labels={labels}
								disabled={disabled}
								size={size}
								v-model:value={value.value}
							>
								{{ icon: slots.icon }}
							</IColorPickerPanelBase>
						) : (
							<IPopover id={`${id}-popup`} title={words.value.open} closeLabel={words.value.close}>
								<IColorPickerPanelBase
									id={id}
									classes={panelClasses(size)}
									alpha={alpha}
									swatches={swatches}
									eyedropper={eyedropper}
									locale={locale}
									labels={labels}
									disabled={disabled}
									size={size}
									v-model:value={value.value}
								>
									{{ icon: slots.icon }}
								</IColorPickerPanelBase>
							</IPopover>
						)}
					</>
				),
			}}
		</IColorPickerBase>
	);
}
