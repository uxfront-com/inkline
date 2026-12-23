import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { CommandGroup } from "../types.ts";

const commands: Array<CommandGroup> = [
	{
		label: "Project",
		commands: [
			{ value: "new", label: "New project", keywords: ["create", "add"] },
			{ value: "duplicate", label: "Duplicate project", keywords: ["copy"] },
			{ value: "export", label: "Export project", keywords: ["download"] },
			{ value: "archive", label: "Archive project" },
			{
				value: "assign",
				label: "Assign to…",
				page: [
					{ value: "ada", label: "Ada Lovelace" },
					{ value: "grace", label: "Grace Hopper" },
				],
			},
		],
	},
	{
		label: "Go to",
		commands: [
			{ value: "home", label: "Go to home" },
			{ value: "inbox", label: "Go to inbox" },
			{ value: "members", label: "Go to members" },
			{ value: "billing", label: "Go to billing" },
			{ value: "settings", label: "Go to settings" },
			{ value: "help", label: "Go to help" },
		],
	},
];

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * A palette inside a form. Its text is no part of what the form submits, and running a command submits
 * nothing. The page lists the value of each command that ran.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteForm() {
	const open = ref(false);
	const note = ref("");
	const ran = ref("");

	function run(value: string) {
		ran.value = `${ran.value} ${value}`.trim();
	}

	return (
		<form class="_display:grid _align-content:start _gap:md _width:full _max-width:[24rem] _min-height:[30rem] _margin-inline:[auto]">
			<IField id="form-note" label="Note">
				{{
					default: (control) => (
						<IInput
							id={control.id}
							ariaDescribedby={control.ariaDescribedby}
							ariaInvalid={control.ariaInvalid}
							required={control.required}
							disabled={control.disabled}
							size={control.size}
							name="note"
							v-model:value={note.value}
						/>
					),
				}}
			</IField>
			<div>
				<IButton label="Search commands" onClick={() => (open.value = true)} />
			</div>
			<output class="_min-height:[1.25rem] _font-size:sm _color:text-weak">{ran.value}</output>
			<ICommandPalette
				id="form-commands"
				commands={commands}
				v-model:open={open.value}
				onRun={(value: string) => run(value)}
			/>
		</form>
	);
}
