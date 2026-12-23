// A harness parent that puts the headless parts together, as people do with their own styles: a View
// with one on in a form, whose first value comes back on `formReset`, and a Text style with several on.
// The first item of each fills its slot, and the others take their `label`. It emits `view`, `format`
// and `reset`.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IToggleGroupBase from "../../../src/components/toggle-group/headless/IToggleGroupBase.uf.tsx";
import IToggleGroupButtonBase from "../../../src/components/toggle-group/headless/IToggleGroupButtonBase.uf.tsx";
import IToggleGroupRadioBase from "../../../src/components/toggle-group/headless/IToggleGroupRadioBase.uf.tsx";

export default function ToggleGroupBaseCase() {
	const emit = defineEmits<{
		view: [value: string];
		format: [value: string | Array<string>];
		reset: [];
	}>();
	const view = ref("list");
	const format = ref<string | Array<string>>(["bold"]);
	watch(
		() => view.value,
		(next) => {
			// Svelte's radios say `null` as their form resets, before the first value is back.
			if (next) {
				emit("view", next);
			}
		},
	);
	watch(
		() => format.value,
		(next) => emit("format", next),
	);
	return (
		<form>
			<IToggleGroupBase
				label="View"
				onFormReset={() => {
					emit("reset");
					view.value = "list";
				}}
			>
				<IToggleGroupRadioBase option="list" name="view" v-model:selected={view.value}>
					<b>List</b>
				</IToggleGroupRadioBase>
				<IToggleGroupRadioBase
					option="board"
					label="Board"
					name="view"
					disabled={true}
					v-model:selected={view.value}
				/>
				<IToggleGroupRadioBase option="map" label="Map" name="view" v-model:selected={view.value} />
			</IToggleGroupBase>
			<IToggleGroupBase label="Text style" multiple={true}>
				<IToggleGroupButtonBase option="bold" v-model:value={format.value}>
					<b>Bold</b>
				</IToggleGroupButtonBase>
				<IToggleGroupButtonBase option="italic" label="Italic" v-model:value={format.value} />
			</IToggleGroupBase>
			<button type="reset">Reset</button>
		</form>
	);
}
