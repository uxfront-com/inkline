import { nextTick, onMounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISelect from "../styled/ISelect.uf.tsx";
import type { SelectItem } from "../types.ts";
import { labelIcons } from "./options";

/** What the open Select picks from: a group, a separator, and two options in no group. */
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
// `aria-hidden`. A multiple Select at the top shows a tag, and a single one below it shows every other
// part of the field, with its panel open for real below it.
//
// An open panel is in the top layer, over every marker, so each dot and line stays outside its box.
// Both fields are 14rem wide and centered, and the panel is as wide as its field, so the lines on the
// sides end 7rem from the stage's middle, or on the part inside the field they name, and the panel's
// marker hangs below it. Markers 2, 3 and 5
// sit in the gap between the two fields, over the leading icon, the icon and the value. The rows are
// measured from the stage's top, with the Select's `md` size. A bracket value can't hold a `+`, and
// subtracting a negative length adds it.
/**
 * The parts of a Select with its panel open below it, beside a multiple Select that shows a tag.
 *
 * 1. **Trigger** — The field, the root `<div>` with the `select` class. It draws the border, the background and the focus ring, and holds the parts below.
 * 2. **Leading icon** — Optional, in the `leading` slot. An icon before the value, hidden from assistive technologies.
 * 3. **Icon** — Optional, in the `icon` slot. An icon for each option, shown in the panel, beside the picked value and in each tag, hidden from assistive technologies.
 * 4. **Tag** — With `multiple`, an `ITag` for each value, with its own remove button. The tags sit beside the button, inside the field.
 * 5. **Value** — The picked option's label, or the placeholder, inside the `<button>` with the `combobox` role. Beside tags, it's read out but not shown.
 * 6. **Arrow** — The chevron, which turns as the panel opens, hidden from assistive technologies.
 * 7. **Panel** — The `listbox`, a popover in the top layer while it's open, as wide as the field, which scrolls when the screen has no room for every option.
 * 8. **Group label** — Optional. A heading for a group of options.
 * 9. **Option** — One choice, with its hover, highlighted, selected and disabled states, and a check mark when it's picked.
 * 10. **Separator** — Optional. A rule between options or groups.
 *
 * @requires interactivity
 * @category Components/Forms/Select
 */
export default function SelectAnatomy() {
	const labels = ref<Array<string>>(["bug"]);
	const kind = ref("docs");

	// The panel opens for real once the Select has handed its control to the button. It's `manual`,
	// so a press on the page doesn't close it, and nothing in an `inert` stage can take focus.
	onMounted(async () => {
		await nextTick();
		const panel = document.getElementById("anatomy-kind-panel");
		const button = panel?.parentElement?.querySelector(":scope > button");
		if (!panel || !button) return;
		panel.popover = "manual";
		button.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
	});

	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:full _max-width:[22rem] _height:[21.5rem] _margin-inline:[auto] _padding-top:[0.5rem] _font-size:md"
		>
			<div class="_width:[14rem] _margin-inline:[auto]">
				<ISelect
					id="anatomy-labels"
					name="anatomy-labels"
					ariaLabel="Labels"
					multiple={true}
					options={kinds}
					nativeOnTouch={false}
					v-model:value={labels.value}
				>
					{{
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
				</ISelect>
			</div>
			<div class="_width:[14rem] _margin-inline:[auto] _margin-top:[3rem]">
				<ISelect
					id="anatomy-kind"
					name="anatomy-kind"
					ariaLabel="Kind"
					options={kinds}
					nativeOnTouch={false}
					v-model:value={kind.value}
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
				</ISelect>
			</div>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _top:[6.875rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-7rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _top:[3.25rem] _inset-inline-start:[calc(50%_-_5.6875rem)] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[0] _height:[1.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _top:[3.25rem] _inset-inline-start:[calc(50%_-_4.1875rem)] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
				<span class="_width:[0] _height:[1.875rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _top:[1.625rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-6.5625rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _top:[3.25rem] _inset-inline-start:[calc(50%_-_2.125rem)] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
				<span class="_width:[0] _height:[1.8125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _top:[6.875rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-6.1875rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="7"
				class="_position:absolute _top:[18.85rem] _inset-inline-start:[50%] _margin-inline-start:[-0.625rem] _flex-direction:column _display:flex _align-items:center"
			>
				<span class="_width:[0] _height:[1rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					7
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="8"
				class="_position:absolute _top:[9.4375rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-7rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					8
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="9"
				class="_position:absolute _top:[15.5rem] _margin-top:[-0.625rem] _inset-inline-start:[calc(50%_-_-7rem)] _inset-inline-end:[0] _display:flex _align-items:center"
			>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					9
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="10"
				class="_position:absolute _top:[14.25rem] _margin-top:[-0.625rem] _inset-inline-start:[0] _inset-inline-end:[calc(50%_-_-6.6875rem)] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					10
				</span>
				<span class="_flex-grow:[1] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
		</div>
	);
}
