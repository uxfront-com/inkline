import type { Command, CommandGroup } from "../types.ts";

/** The people a task goes to, on the second step of "Assign to…". */
export const people: Array<Command> = [
	{ value: "ada", label: "Ada Lovelace" },
	{ value: "grace", label: "Grace Hopper" },
];

/** What an app's palette could hold, in groups, with other words for some and shortcuts for others. */
export const commands: Array<CommandGroup> = [
	{
		label: "Project",
		commands: [
			{ value: "new", label: "New project", keywords: ["create", "add"], shortcut: "⌘N" },
			{ value: "duplicate", label: "Duplicate project", keywords: ["copy"], shortcut: "⌘D" },
			{ value: "export", label: "Export project", keywords: ["download", "PDF"] },
			{ value: "archive", label: "Archive project" },
		],
	},
	{
		label: "People",
		commands: [
			{ value: "invite", label: "Invite people", keywords: ["share", "add"] },
			{ value: "assign", label: "Assign to…", page: people },
		],
	},
	{
		label: "Account",
		commands: [
			{ value: "settings", label: "Open settings", keywords: ["preferences"], shortcut: "⌘," },
			{ value: "sign-out", label: "Sign out everywhere", keywords: ["log out"] },
		],
	},
];

const PERSON = "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z";

/** The path of a command's icon, by its value. */
export const commandIcons: Record<string, string> = {
	new: "M5 12h14M12 5v14",
	duplicate:
		"M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2zM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2",
	export: "M12 15V3M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5",
	archive:
		"M3 3h18a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4",
	invite:
		"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM19 8v6M22 11h-6",
	assign:
		"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM16 11l2 2 4-4",
	settings: "M4 6h8M16 6h4M4 12h2M10 12h10M4 18h6M14 18h6M14 4v4M8 10v4M12 16v4",
	"sign-out": "M16 17l5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
	ada: PERSON,
	grace: PERSON,
};

/** The name of the command with this value, or of a person "Assign to…" lists. */
export function commandName(value: string): string {
	const all = [...commands.flatMap((group) => group.commands), ...people];
	return all.find((command) => command.value === value)?.label ?? value;
}
