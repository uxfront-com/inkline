import { onMounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { Command } from "../types.ts";

const projectCommands: Array<Command> = [
	{ value: "new", label: "New project" },
	{ value: "duplicate", label: "Duplicate project" },
];
const helpCommands: Array<Command> = [
	{ value: "docs", label: "Read the docs" },
	{ value: "contact", label: "Contact support" },
];

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * One palette opens with a shortcut of its own, ⌘⇧E or Ctrl+Shift+E, which its button shows as the
 * reader's keyboard has it. The other has none, and only its button opens it.
 *
 * @requires interactivity
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteShortcuts() {
	const project = ref(false);
	const help = ref(false);
	const said = ref("");
	const shortcut = ref("Ctrl+Shift+E");

	// The reader's own keyboard is known only once the page is in a browser.
	onMounted(() => {
		if (/Mac|iP/.test(navigator.platform)) shortcut.value = "⌘⇧E";
	});

	function run(value: string) {
		const command = [...projectCommands, ...helpCommands].find((one) => one.value === value);
		said.value = `${command?.label} ran`;
	}

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _justify-content:center _gap:sm _min-height:[30rem]">
			<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:sm">
				<IButton label="Search project commands" onClick={() => (project.value = true)}>
					{{
						default: () => (
							<>
								Search project commands <kbd class="_font-size:xs">{shortcut.value}</kbd>
							</>
						),
					}}
				</IButton>
				<IButton label="Search help" variant="outline" onClick={() => (help.value = true)} />
			</div>
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{said.value}
			</p>
			<ICommandPalette
				id="project-commands"
				title="Project commands"
				openShortcut="mod+shift+e"
				commands={projectCommands}
				v-model:open={project.value}
				onRun={(value: string) => run(value)}
			/>
			<ICommandPalette
				id="help-commands"
				title="Help"
				openShortcut=""
				commands={helpCommands}
				v-model:open={help.value}
				onRun={(value: string) => run(value)}
			/>
		</div>
	);
}
