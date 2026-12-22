import { nextTick, onMounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import type { SelectItem } from "../../select/types.ts";
import ICombobox from "../styled/ICombobox.uf.tsx";
import { labelIcons } from "./options";

/** What it searches: a group, a separator and two options in no group. "u" is in all but Docs. */
const kinds: Array<SelectItem> = [
	{
		label: "Type",
		options: [
			{ value: "bug", label: "Bug" },
			{ value: "feature", label: "Feature" },
		],
	},
	{ separator: true },
	{ value: "docs", label: "Docs" },
	{ value: "question", label: "Question" },
];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. One multiple Combobox shows every part, with "u" typed in it, so its panel narrows
// and ends with the create option.
//
// An open panel is in the top layer, over every marker, so each dot and line stays outside its box.
// The field is 14rem wide and centered, and the panel is as wide, so the lines on the sides end 7rem
// from the stage's middle, or on the part inside the field they name, and the panel's marker hangs
// below it. The rows are measured from the stage's top, with the Combobox's `md` size. A bracket value
// can't hold a `+`, and subtracting a negative length adds it.
/**
 * The parts of a Combobox with several values, "u" typed in it and its panel open below it.
 *
 * 1. **Field** — The root, a `<div>` with the `select` and `combobox` classes. It draws the border, the background and the focus ring, and holds the parts below.
 * 2. **Leading icon** — Optional, in the `leading` slot. An icon before the text, hidden from assistive technologies.
 * 3. **Icon** — Optional, in the `icon` slot. An icon for each option, shown in the panel, before the picked value's text and in each tag, hidden from assistive technologies.
 * 4. **Text** — The `<input>` people type in. It has the `combobox` role, and shows the picked option's label.
 * 5. **Toggle** — A `<button>` with the chevron, which opens and closes the panel and turns as it does. It's out of the tab order.
 * 6. **Tag** — With `multiple`, an `ITag` for each value, with its own remove button, on a row under the text.
 * 7. **Panel** — The `listbox`, a popover in the top layer while it's open, as wide as the field, which scrolls when the screen has no room for every option.
 * 8. **Group label** — Optional. A heading for a group of options.
 * 9. **Option** — One suggestion, with its hover, highlighted, selected and disabled states, and a check mark when it's picked.
 * 10. **Separator** — Optional. A rule between options or groups.
 * 11. **Create option** — With `creatable`, a last option that adds what people typed. Without it, the panel says "No results" when nothing matches.
 *
 * @requires interactivity
 * @category Components/Forms/Combobox
 */
export default function ComboboxAnatomy() {
	const value = ref<Array<string>>(["bug"]);
	const text = ref("u");

	// The panel opens for real once the Combobox listens. Nothing in an `inert` stage takes focus, so
	// nothing closes it either, but for a press on the page, which the stage keeps from reaching it.
	onMounted(async () => {
		await nextTick();
		const control = document.getElementById("anatomy-labels");
		control?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
	});

	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:full _max-width:[22rem] _height:[19rem] _margin-inline:[auto] _padding-top:[2rem] _font-size:md"
		>
			<div class="_width:[14rem] _margin-inline:[auto]">
				<ICombobox
					id="anatomy-labels"
					name="anatomy-labels"
					ariaLabel="Labels"
					multiple={true}
					creatable={true}
					options={kinds}
					v-model:value={value.value}
					v-model:text={text.value}
				>
					{{
						leading: () => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42zM7.5 7.5h.01" />
							</svg>
						),
						icon: (scope) => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d={labelIcons[scope.option.value]} />
							</svg>
						),
					}}
				</ICombobox>
			</div>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[3.125rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-7rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[0] _inset-inline-start:[calc(50%_-_6.0625rem)] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[1.375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[5rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-5.9375rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[0] _inset-inline-start:[calc(50%_-_4.75rem)] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[0] _height:[1.375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _top:[0] _inset-inline-start:[calc(50%_-_-5.6875rem)] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
				<span class="_width:[0] _height:[1.375rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _top:[5rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_2.25rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="7"
				class="_position:absolute _top:[16.6875rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					7
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="8"
				class="_position:absolute _top:[7.4375rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-7rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					8
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="9"
				class="_position:absolute _top:[9.25rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-7rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					9
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="10"
				class="_position:absolute _top:[12.25rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-7rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					10
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="11"
				class="_position:absolute _top:[15.375rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-7rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					11
				</span>
			</span>
		</div>
	);
}
