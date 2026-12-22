import { defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { comboboxRecipe, selectRecipe } from "virtual:styleframe";

import type { SelectOption } from "../../select/types.ts";
import ITag from "../../tag/styled/ITag.uf.tsx";
import IComboboxBase from "../headless/IComboboxBase.uf.tsx";
import type { ComboboxProps } from "../types.ts";

/**
 * The styled Combobox: the headless Combobox with the theme's select and combobox recipes, and a
 * styled `ITag` for each value of a multiple one. People type to find an option in a long list, and
 * pick one, or several. It looks like the Select, through the same `--select--…` tokens, so one class
 * on it restyles every part, the panel and the tags included.
 *
 * `value` binds a string, or an array with `multiple`, and `text` what people typed. `create` fires
 * with the text of a value people add, with `creatable`. `id`, the ARIA props and `autocomplete` go on
 * the text field, `name` on a hidden native `<select>`, `form` on both, and every attribute the
 * Combobox doesn't declare, its `class` and `style` included, on the root. The root mirrors `size` and
 * the panel's state as `data-size` and `data-state`. In a Field, bind its slot props: `id`,
 * `ariaDescribedby`, `ariaInvalid`, `required`, `disabled` and `size`.
 */
export default function ICombobox({
	id,
	name,
	options,
	multiple = false,
	placeholder,
	color,
	variant,
	size = "md",
	disabled = false,
	readonly = false,
	required = false,
	allowCustomValue = false,
	creatable = false,
	filter = true,
	form,
	autocomplete = "off",
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
	createLabel = 'Create "{text}"',
	emptyLabel = "No results",
	resultLabel = "{count} result",
	resultsLabel = "{count} results",
	toggleLabel = "Suggestions",
	removeLabel = "Remove {label}",
	removedLabel = "{label} removed",
}: ComboboxProps) {
	const value = defineModel<string | Array<string>>("value", { default: "" });
	const text = defineModel<string>("text", { default: "" });
	const emit = defineEmits<{ create: [text: string] }>();
	const slots = defineSlots<{
		/** An icon before the text, hidden from assistive technologies. */
		leading?(): Element;
		/** The chevron in the toggle button. */
		arrow?(): Element;
		/** How an option reads in the panel. The check mark stays beside it. */
		option?(props: { option: SelectOption; selected: boolean; active: boolean }): Element;
		/** How a picked value reads in its tag. The remove button stays beside it. */
		tag?(props: { option: SelectOption }): Element;
		/** How a group's heading reads. */
		groupLabel?(props: { label: string }): Element;
		/** The rule between options or groups. */
		separator?(): Element;
		/** An option's icon, in the panel, before the picked value's text and in its tag. */
		icon?(props: { option: SelectOption }): Element;
	}>();

	// Each slot with props is filled here, with the default it stands for, rather than passed on as it
	// is: Angular's output loses the props of a slot passed on, so the icon's holder is always drawn,
	// and the recipe hides it while it's empty.
	return (
		<IComboboxBase
			class={[selectRecipe({ color, variant, size }), comboboxRecipe()]}
			id={id}
			name={name}
			options={options}
			multiple={multiple}
			placeholder={placeholder}
			size={size}
			disabled={disabled}
			readonly={readonly}
			required={required}
			allowCustomValue={allowCustomValue}
			creatable={creatable}
			filter={filter}
			form={form}
			autocomplete={autocomplete}
			ariaLabel={ariaLabel}
			ariaDescribedby={ariaDescribedby}
			ariaInvalid={ariaInvalid}
			createLabel={createLabel}
			emptyLabel={emptyLabel}
			resultLabel={resultLabel}
			resultsLabel={resultsLabel}
			toggleLabel={toggleLabel}
			removeLabel={removeLabel}
			removedLabel={removedLabel}
			v-model:value={value.value}
			v-model:text={text.value}
			onCreate={(created: string) => emit("create", created)}
		>
			{{
				leading: slots.leading,
				arrow: slots.arrow,
				option: (scope) => (
					<>
						{slots.option?.({
							option: scope.option,
							selected: scope.selected,
							active: scope.active,
						}) ?? scope.option.label}
					</>
				),
				tag: (scope) => <>{slots.tag?.({ option: scope.option }) ?? scope.option.label}</>,
				groupLabel: (scope) => <>{slots.groupLabel?.({ label: scope.label }) ?? scope.label}</>,
				separator: slots.separator,
				icon: (scope) => <>{slots.icon?.({ option: scope.option })}</>,
				tagItem: (item) => (
					<ITag
						data-slot="tag"
						label={item.option.label}
						size={size}
						removable={item.removable}
						removeLabel={item.removeLabel}
						disabled={item.disabled}
					>
						{{
							default: () => (
								<>
									{slots.icon ? (
										<span data-slot="icon" aria-hidden="true">
											{slots.icon?.({ option: item.option })}
										</span>
									) : null}
									{slots.tag?.({ option: item.option }) ?? item.option.label}
								</>
							),
						}}
					</ITag>
				),
			}}
		</IComboboxBase>
	);
}
