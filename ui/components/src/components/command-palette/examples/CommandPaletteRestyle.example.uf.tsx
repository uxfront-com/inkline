import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./CommandPaletteRestyle.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { Command } from "../types.ts";

const commands: Array<Command> = [
	{ value: "new", label: "New project", shortcut: "⌘N" },
	{ value: "duplicate", label: "Duplicate project", shortcut: "⌘D" },
	{ value: "settings", label: "Open settings" },
];

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * One class makes the commands roomier and the highlight thicker, through the palette's tokens.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteRestyle() {
	const open = ref(false);
	const said = ref("");

	function run(value: string) {
		said.value = `${commands.find((command) => command.value === value)?.label} ran`;
	}

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _justify-content:center _gap:sm _min-height:[30rem]">
			<IButton label="Search commands" onClick={() => (open.value = true)} />
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{said.value}
			</p>
			<ICommandPalette
				id="restyled-commands"
				class="roomy-palette"
				commands={commands}
				v-model:open={open.value}
				onRun={(value: string) => run(value)}
			/>
		</div>
	);
}
