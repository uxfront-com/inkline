import { defineModel, defineOptions } from "@uxfront/unframework";
import { textareaRecipe } from "virtual:styleframe";

import ITextareaBase from "../headless/ITextareaBase.uf.tsx";
import ITextareaControlBase from "../headless/ITextareaControlBase.uf.tsx";
import ITextareaCountBase from "../headless/ITextareaCountBase.uf.tsx";
import type { TextareaProps } from "../types.ts";

/**
 * The styled Textarea: a native `<textarea>` for text over several lines, with a count under it when
 * it has a `limit`, styled together by the Textarea recipe, which takes the Input's colors, variants
 * and five sizes. `value` binds through to the control. A consumer's `class` and `style` stay on the
 * root `<div>`, and every other attribute, listener and ref lands on the `<textarea>`. The root
 * mirrors `size`, `rows`, `autoGrow`, `maxRows` (only with `autoGrow`) and `limit` as `data-size`,
 * `data-rows`, `data-auto-grow`, `data-max-rows` and `data-limit`, and the parts carry
 * `data-slot="control"` and `data-slot="count"`. It has no slots and no `resize` prop: people
 * resize it on the block axis, unless it grows on its own or is disabled.
 */
export default function ITextarea({
	id,
	name,
	placeholder,
	disabled,
	readonly,
	required,
	autocomplete,
	rows = 3,
	autoGrow = false,
	maxRows,
	limit,
	color,
	variant,
	size = "md",
	ariaLabel,
	ariaDescribedby,
	ariaInvalid,
	...rest
}: TextareaProps) {
	defineOptions({ inheritAttrs: false });
	const value = defineModel<string>("value", { default: "" });

	return (
		<ITextareaBase
			class={textareaRecipe({ color, variant, size, autogrow: autoGrow })}
			data-size={size}
			data-rows={rows}
			data-auto-grow={autoGrow ? "" : undefined}
			data-max-rows={autoGrow ? maxRows : undefined}
			data-limit={limit}
		>
			<ITextareaControlBase
				{...rest}
				class="textarea-field"
				id={id}
				name={name}
				placeholder={placeholder}
				disabled={disabled}
				readonly={readonly}
				required={required}
				autocomplete={autocomplete}
				rows={rows}
				autoGrow={autoGrow}
				maxRows={maxRows}
				limit={limit}
				ariaLabel={ariaLabel}
				ariaDescribedby={ariaDescribedby}
				ariaInvalid={ariaInvalid}
				v-model:value={value.value}
			/>
			{limit !== undefined ? (
				<ITextareaCountBase
					class="textarea-count"
					id={id ? `${id}-count` : undefined}
					value={value.value}
					limit={limit}
				/>
			) : null}
		</ITextareaBase>
	);
}
