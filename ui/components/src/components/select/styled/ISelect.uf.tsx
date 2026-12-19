import { defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { selectRecipe } from "virtual:styleframe";

import ITag from "../../tag/styled/ITag.uf.tsx";
import ISelectBase from "../headless/ISelectBase.uf.tsx";
import type { SelectOption, SelectProps, SelectTagItem } from "../types.ts";

/**
 * The styled Select: the headless Select with the theme's select recipe, and a styled `ITag` for
 * each value of a multiple one. People pick one option, or several, from a panel that looks like the
 * product, and phones show their own picker. Its look goes through the `--select--…` tokens, so one
 * class on it restyles every part, the panel and the tags included.
 *
 * `value` binds a string, or an array with `multiple`. `name`, `form` and
 * `autocomplete` go on the native `<select>`, and every attribute the Select doesn't declare, its
 * `class` and `style` included, on the root. The root mirrors `size` and the panel's state as `data-size` and `data-state`, and
 * `data-native` where a touch screen gets the native picker. In a Field, bind its slot props: `id`,
 * `ariaDescribedby`, `ariaInvalid`, `required`, `disabled` and `size`.
 */
export default function ISelect({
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
	nativeOnTouch = true,
	form,
	autocomplete,
	ariaLabel,
	ariaDescribedby,
	ariaInvalid = false,
	removeLabel = "Remove {label}",
	removedLabel = "{label} removed",
	countLabel = "{count} selected",
}: SelectProps) {
	const value = defineModel<string | Array<string>>("value", { default: "" });
	const slots = defineSlots<{
		/** An icon before the value, hidden from assistive technologies. */
		leading?(): Element;
		/** How the picked value reads in the field, from the picked options, or `text`, what it reads otherwise. */
		selected?(props: { selected: Array<SelectOption>; text: string }): Element;
		/** The chevron, hidden from assistive technologies. */
		arrow?(): Element;
		/** How an option reads in the panel. The check mark stays beside it. */
		option?(props: { option: SelectOption; selected: boolean; active: boolean }): Element;
		/** How a picked value reads in its tag. The remove button stays beside it. */
		tag?(props: { option: SelectOption }): Element;
		/** How a group's heading reads. */
		groupLabel?(props: { label: string }): Element;
		/** The rule between options or groups. */
		separator?(): Element;
		/** An option's icon, in the panel, beside the picked value and in its tag. */
		icon?(props: { option: SelectOption }): Element;
	}>();

	// Each slot with props is filled here, with the default it stands for, rather than passed on as it
	// is: Angular's output loses the props of a slot passed on, so the icon's holder is always drawn,
	// and the recipe hides it while it's empty.
	return (
		<ISelectBase
			class={selectRecipe({ color, variant, size })}
			id={id}
			name={name}
			options={options}
			multiple={multiple}
			placeholder={placeholder}
			size={size}
			disabled={disabled}
			readonly={readonly}
			required={required}
			nativeOnTouch={nativeOnTouch}
			form={form}
			autocomplete={autocomplete}
			ariaLabel={ariaLabel}
			ariaDescribedby={ariaDescribedby}
			ariaInvalid={ariaInvalid}
			removeLabel={removeLabel}
			removedLabel={removedLabel}
			countLabel={countLabel}
			v-model:value={value.value}
		>
			{{
				leading: slots.leading,
				selected: (scope) => (
					<>{slots.selected?.({ selected: scope.selected, text: scope.text }) ?? scope.text}</>
				),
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
				tags: (scope: { items: Array<SelectTagItem> }) => (
					<>
						{scope.items.map((item) => (
							<ITag
								key={item.option.value}
								data-slot="tag"
								label={item.option.label}
								size={size}
								removable={item.removable}
								removeLabel={item.removeLabel}
								disabled={disabled}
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
						))}
					</>
				),
			}}
		</ISelectBase>
	);
}
