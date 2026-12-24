import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { Command } from "../types.ts";

const people: Array<Command> = [
	{ value: "ada", label: "Ada Lovelace" },
	{ value: "grace", label: "Grace Hopper" },
	{ value: "katherine", label: "Katherine Johnson" },
	{ value: "margaret", label: "Margaret Hamilton" },
];
const taskCommands: Array<Command> = [
	{ value: "assign", label: "Assign to…", keywords: ["owner", "person"], page: people },
	{ value: "rename", label: "Rename task" },
	{ value: "close", label: "Close task", keywords: ["done", "finish"] },
];

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * "Assign to…" opens a page of its own, with people to pick from. Backspace in the empty field, Escape
 * or the Back button goes back to it.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPalettePages() {
	const open = ref(false);
	const said = ref("");

	function run(value: string) {
		const person = people.find((one) => one.value === value);
		const command = taskCommands.find((one) => one.value === value);
		said.value = person ? `Assigned to ${person.label}` : `${command?.label} ran`;
	}

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _justify-content:center _gap:sm _min-height:[30rem]">
			<IButton label="Search task commands" onClick={() => (open.value = true)} />
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{said.value}
			</p>
			<ICommandPalette
				id="task-commands"
				title="Task commands"
				commands={taskCommands}
				v-model:open={open.value}
				onRun={(value: string) => run(value)}
			/>
		</div>
	);
}
