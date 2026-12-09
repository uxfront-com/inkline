import { computed, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { checkboxGroupRecipe } from "virtual:styleframe";

import ICheckboxGroupBase from "../headless/ICheckboxGroupBase.uf.tsx";
import type { CheckboxGroupProps } from "../types.ts";
import ICheckboxGroupItem from "./ICheckboxGroupItem.uf.tsx";

/**
 * The styled Checkbox Group: a `<fieldset>` named by its legend, with a Checkbox per option.
 * `value` lists the checked options' values, in the options' order, and binds two ways. Every box
 * shares `name`, `size` and `color`, and reads invalid while the group does. `selectAll` adds a box
 * above the options, with no `name`, that's checked when every option is, mixed when some are, and
 * checks or clears them all. A consumer's attributes, listeners and ref land on the `<fieldset>`,
 * which mirrors `size` and `orientation` as `data-size` and `data-orientation`.
 */
export default function ICheckboxGroup({
	id,
	legend,
	options = [],
	name,
	color,
	size = "md",
	orientation = "vertical",
	disabled,
	selectAll,
	ariaDescribedby,
	ariaInvalid,
}: CheckboxGroupProps) {
	const value = defineModel<Array<string>>("value", { default: [] });
	const slots = defineSlots<{ default?(): Element }>();

	const all = computed(
		() => options.length > 0 && options.every((option) => value.value.includes(option.value)),
	);
	// Worked out from the options whenever they change, so it can't disagree with them.
	const some = computed(
		() => !all.value && options.some((option) => value.value.includes(option.value)),
	);

	function toggle(option: string, checked: boolean) {
		value.value = options
			.map((candidate) => candidate.value)
			.filter((candidate) => (candidate === option ? checked : value.value.includes(candidate)));
	}

	// Checking the box, from unchecked or mixed, checks every option, and unchecking it clears them
	// all. It never goes back to an earlier selection, so a press always does what the box shows.
	function toggleAll(checked: boolean) {
		value.value = checked ? options.map((option) => option.value) : [];
	}

	return (
		<ICheckboxGroupBase
			class={checkboxGroupRecipe({ size, orientation })}
			data-size={size}
			data-orientation={orientation}
			id={id}
			legend={legend}
			disabled={disabled}
			ariaDescribedby={ariaDescribedby}
			ariaInvalid={ariaInvalid}
		>
			{{
				default: () => <>{slots.default?.() ?? legend}</>,
				options: () => (
					<>
						{selectAll && (
							<div data-slot="select-all">
								<ICheckboxGroupItem
									size={size}
									color={color}
									label={selectAll}
									indeterminate={some.value}
									checked={all.value}
									onCheckedChange={toggleAll}
								/>
							</div>
						)}
						<div data-slot="options">
							{options.map((option) => (
								<ICheckboxGroupItem
									key={option.value}
									name={name}
									value={option.value}
									size={size}
									color={color}
									label={option.label}
									ariaInvalid={ariaInvalid}
									checked={value.value.includes(option.value)}
									onCheckedChange={(checked: boolean) => toggle(option.value, checked)}
								/>
							))}
						</div>
					</>
				),
			}}
		</ICheckboxGroupBase>
	);
}
