import { computed, ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ToolbarPlayground.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IToggleGroup from "../../toggle-group/styled/IToggleGroup.uf.tsx";
import IToolbar from "../styled/IToolbar.uf.tsx";
import IToolbarSeparator from "../styled/IToolbarSeparator.uf.tsx";
import { alignments, styles } from "./content";

// The two groups bind a value of their own, and each change people make is a new version. Undo and Redo
// step through the versions and write both back, which the watcher sees and leaves alone.
/**
 * Text formatting, with every other prop left to its default. The tools change the line below them, and
 * Undo and Redo step through the changes. Both stay focusable while they're disabled, so people who
 * hold Undo stay on it once there's nothing left to undo.
 *
 * @category Components/Actions/Toolbar
 */
export default function ToolbarPlayground() {
	const marks = ref<Array<string>>(["bold"]);
	const alignment = ref("left");
	const versions = ref([{ marks: ["bold"], alignment: "left" }]);
	const shown = ref(0);
	const canUndo = computed(() => shown.value > 0);
	const canRedo = computed(() => shown.value < versions.value.length - 1);

	watch(
		() => `${marks.value.join(" ")}, ${alignment.value}`,
		(look) => {
			const version = versions.value[shown.value];
			if (version && look === `${version.marks.join(" ")}, ${version.alignment}`) return;
			const next = { marks: marks.value, alignment: alignment.value };
			versions.value = [...versions.value.slice(0, shown.value + 1), next];
			shown.value += 1;
		},
	);
	function show(index: number) {
		const version = versions.value[index];
		if (!version) return;
		shown.value = index;
		marks.value = version.marks;
		alignment.value = version.alignment;
	}

	return (
		<div class="_display:flex _flex-direction:column _gap:md">
			<IToolbar label="Text formatting">
				<IButton
					variant="outline"
					label="Undo"
					disabled={!canUndo.value}
					focusableWhenDisabled={true}
					onClick={() => show(shown.value - 1)}
				/>
				<IButton
					variant="outline"
					label="Redo"
					disabled={!canRedo.value}
					focusableWhenDisabled={true}
					onClick={() => show(shown.value + 1)}
				/>
				<IToolbarSeparator />
				<IToggleGroup
					label="Text style"
					multiple={true}
					options={styles}
					v-model:value={marks.value}
				/>
				<IToolbarSeparator />
				<IToggleGroup label="Alignment" options={alignments} v-model:value={alignment.value} />
			</IToolbar>
			<p
				class="toolbar-playground-text _margin:0"
				data-marks={marks.value.join(" ")}
				data-alignment={alignment.value}
			>
				The tools change how this line looks.
			</p>
		</div>
	);
}
