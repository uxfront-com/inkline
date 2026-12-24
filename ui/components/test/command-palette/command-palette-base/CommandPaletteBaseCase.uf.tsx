// A harness parent. Each `scenario` renders the headless palette and a button that opens it:
//
// - `default`: its own markup, with no slot filled.
// - `slots`: every slot filled by the page: the icon, a command's text, and the close and Back buttons.
//
// `opened` opens it from the start. It emits `run`.
import { defineEmits, ref } from "@uxfront/unframework";

import ICommandPaletteBase from "../../../src/components/command-palette/headless/ICommandPaletteBase.uf.tsx";
import type { CommandItem } from "../../../src/components/command-palette/types.ts";

export interface CommandPaletteBaseCaseProps {
	scenario?: "default" | "slots";
	opened?: boolean;
}

const commands: Array<CommandItem> = [
	{ value: "reload", label: "Reload", shortcut: "⌘R" },
	{
		label: "Project",
		commands: [
			{ value: "new", label: "New project" },
			{ value: "assign", label: "Assign to…", page: [{ value: "ada", label: "Ada Lovelace" }] },
		],
	},
];

export default function CommandPaletteBaseCase({
	scenario = "default",
	opened = false,
}: CommandPaletteBaseCaseProps) {
	const emit = defineEmits<{ run: [value: string] }>();
	const open = ref(opened);

	return (
		<div>
			<button
				type="button"
				id="opener"
				onClick={() => {
					open.value = true;
				}}
			>
				Find a command
			</button>
			{scenario === "default" ? (
				<ICommandPaletteBase
					id="palette"
					commands={commands}
					v-model:open={open.value}
					onRun={(value: string) => emit("run", value)}
				/>
			) : null}
			{scenario === "slots" ? (
				<ICommandPaletteBase
					id="palette"
					commands={commands}
					v-model:open={open.value}
					onRun={(value: string) => emit("run", value)}
				>
					{{
						icon: (scope) => <i class="command-icon">{scope.command.value.slice(0, 1)}</i>,
						command: (scope) => (
							<b class="command-text">
								{scope.command.label}
								{scope.active ? " (now)" : ""}
							</b>
						),
						close: () => (
							<button type="button" data-slot="close">
								Done
							</button>
						),
						back: () => (
							<button type="button" data-slot="back">
								All commands
							</button>
						),
					}}
				</ICommandPaletteBase>
			) : null}
		</div>
	);
}
