import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { Command, CommandGroup } from "../types.ts";

const all: Array<Command> = [
	{ value: "new", label: "New project", keywords: ["create"] },
	{ value: "duplicate", label: "Duplicate project", keywords: ["copy"] },
	{ value: "export", label: "Export project", keywords: ["download"] },
	{ value: "invite", label: "Invite people", keywords: ["share"] },
	{ value: "settings", label: "Open settings", keywords: ["preferences"] },
];
const named = (value: string) => all.filter((command) => command.value === value);

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * The last three commands that ran come first, in a group of their own, and stay in the full list too.
 * While people type, a command that's in both shows once.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteRecent() {
	const open = ref(false);
	const said = ref("");
	const recent = ref(["export", "invite"]);
	const commands = computed((): Array<CommandGroup> => [
		{ label: "Recent", commands: recent.value.flatMap((value) => named(value)) },
		{ label: "All commands", commands: all },
	]);

	function run(value: string) {
		recent.value = [value, ...recent.value.filter((other) => other !== value)].slice(0, 3);
		said.value = `${named(value)[0]?.label} ran`;
	}

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _justify-content:center _gap:sm _min-height:[30rem]">
			<IButton label="Search commands" onClick={() => (open.value = true)} />
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{said.value}
			</p>
			<ICommandPalette
				id="recent-commands"
				commands={commands.value}
				v-model:open={open.value}
				onRun={(value: string) => run(value)}
			/>
		</div>
	);
}
