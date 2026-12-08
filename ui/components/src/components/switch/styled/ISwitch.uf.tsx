import { defineModel, defineOptions, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { switchFieldRecipe, switchRecipe } from "virtual:styleframe";

import ISwitchBase from "../headless/ISwitchBase.uf.tsx";
import ISwitchControlBase from "../headless/ISwitchControlBase.uf.tsx";
import ISwitchLabelBase from "../headless/ISwitchLabelBase.uf.tsx";
import type { SwitchProps } from "../types.ts";

/**
 * The styled Switch: an on/off toggle that composes the shell `<label>`, the native
 * `<input type="checkbox" role="switch">` and its text, styled with the `switch` and `switch-field`
 * recipes. `checked` binds through to the control, and the label's text, from the default slot or
 * `label`, names it. A consumer's `class` and `style` stay on the shell `<label>`, and every
 * other attribute, listener and ref lands on the `<input>`. The shell mirrors `size` as `data-size`,
 * and the control and the text carry `data-slot="control"` and `data-slot="label"`.
 */
export default function ISwitch({
	id,
	name,
	value,
	disabled,
	readonly,
	color,
	size = "md",
	label,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid,
	...rest
}: SwitchProps) {
	defineOptions({ inheritAttrs: false });
	const checked = defineModel<boolean>("checked", { default: false });
	const slots = defineSlots<{ default?(): Element }>();

	return (
		<ISwitchBase class={switchRecipe({ size })} data-size={size}>
			<ISwitchControlBase
				{...rest}
				class={switchFieldRecipe({ color, size })}
				id={id}
				name={name}
				value={value}
				v-model:checked={checked.value}
				disabled={disabled}
				readonly={readonly}
				ariaLabel={ariaLabel}
				ariaDescribedby={ariaDescribedby}
				ariaInvalid={ariaInvalid}
			/>
			<ISwitchLabelBase>{slots.default?.() ?? label}</ISwitchLabelBase>
		</ISwitchBase>
	);
}
