import { computed, defineEmits, defineModel, defineOptions } from "@uxfront/unframework";
import { otpCellRecipe, otpInputRecipe, otpRecipe } from "virtual:styleframe";

import IOtpInputBase from "../headless/IOtpInputBase.uf.tsx";
import IOtpInputControlBase from "../headless/IOtpInputControlBase.uf.tsx";
import type { OtpInputProps } from "../types.ts";

/**
 * The styled OTP Input: one text field for a short one-time code, over a cell drawn for each
 * character. People type the code, paste it with its spaces and dashes, or have it filled in, and
 * screen readers meet one field. `groupSize` draws a dash between groups, which the value never has.
 *
 * `value` binds through to the control, and `complete` fires with the code as people put its last
 * character in. It never submits by itself. A consumer's `class` and `style` stay on the root, and
 * every other attribute, listener and ref lands on the `<input>`. The root mirrors `length` and `size`
 * as `data-length` and `data-size`, and the parts carry `data-slot="cell"` and `"control"`.
 * `ariaInvalid` sets `aria-invalid="true"`, which the error border follows.
 */
export default function IOtpInput({
	id,
	name,
	length = 6,
	characters,
	groupSize,
	disabled,
	readonly,
	color,
	variant,
	size = "md",
	required,
	autocomplete,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid,
	...rest
}: OtpInputProps) {
	defineOptions({ inheritAttrs: false });
	const emit = defineEmits<{ complete: [code: string]; focus: []; blur: [] }>();
	const value = defineModel<string>("value", { default: "" });
	/** Each cell by its number, and whether a dash follows it. */
	const cells = computed(() =>
		Array.from({ length }, (_, index) => index + 1).map((number) => ({
			number,
			endsGroup: Boolean(groupSize) && number < length && number % Number(groupSize) === 0,
		})),
	);

	return (
		<IOtpInputBase
			class={[otpRecipe({ size }), otpInputRecipe({ color, variant, size })]}
			data-size={size}
			length={length}
			onComplete={(code: string) => emit("complete", code)}
		>
			{cells.value.map((cell) => (
				<span
					key={cell.number}
					class={otpCellRecipe({ color, variant, size })}
					data-slot="cell"
					data-group-end={cell.endsGroup ? "" : undefined}
					aria-hidden="true"
				/>
			))}
			<IOtpInputControlBase
				{...rest}
				id={id}
				name={name}
				characters={characters}
				v-model:value={value.value}
				disabled={disabled}
				readonly={readonly}
				required={required}
				autocomplete={autocomplete}
				ariaLabel={ariaLabel}
				ariaDescribedby={ariaDescribedby}
				ariaInvalid={ariaInvalid}
				onFocus={() => emit("focus")}
				onBlur={() => emit("blur")}
			/>
		</IOtpInputBase>
	);
}
