import { defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { splitterRecipe } from "virtual:styleframe";

import ISplitterBase from "../headless/ISplitterBase.uf.tsx";
import type { SplitterProps } from "../types.ts";

// What `commit` reports. The type has to sit in this file, since not every target can read an event's
// type from another.
interface SplitterCommit {
	value: number;
	folded: boolean;
}

/**
 * The styled Splitter: the headless Splitter with the theme's splitter recipe. People give more room to
 * the panel they're working in, by dragging the handle, with the arrow keys, or with two buttons that a
 * press on it shows. When one size fits everyone, use a layout that fits instead.
 *
 * Fill `start` and `end`, and give it a `label` that says what it sizes. Bind `value` or `folded` only
 * when your code needs them, and save the size on `commit`. Side by side panels stack when it's under
 * 30rem wide itself. A vertical one is 18.75rem tall, unless a class of yours sets its height. Its look
 * goes through the `--splitter--…` tokens, so one class on it restyles every part.
 */
export default function ISplitter({
	label,
	orientation = "horizontal",
	min = 20,
	max = 80,
	step = 5,
	foldable,
	locale = "en-US",
	labels,
	color,
}: SplitterProps) {
	/** The start panel's share of the room, in percent. Bound or not. */
	const value = defineModel<number>("value", { default: 50 });
	/** Whether the panel that `foldable` names is folded. Bound or not. */
	const folded = defineModel<boolean>("folded", { default: false });
	const emit = defineEmits<{
		/** Once at the end of a change by people, unless it ends where it started. Save the size on this one. */
		commit: [size: SplitterCommit];
	}>();
	const slots = defineSlots<{
		/** The first panel: on the left where the page reads left to right, or on top. */
		start?(): Element;
		/** The second panel. */
		end?(): Element;
	}>();

	return (
		<ISplitterBase
			class={splitterRecipe({ color })}
			label={label}
			orientation={orientation}
			min={min}
			max={max}
			step={step}
			foldable={foldable}
			locale={locale}
			labels={labels}
			v-model:value={value.value}
			v-model:folded={folded.value}
			onCommit={(size: SplitterCommit) => emit("commit", size)}
		>
			{{ start: slots.start, end: slots.end }}
		</ISplitterBase>
	);
}
