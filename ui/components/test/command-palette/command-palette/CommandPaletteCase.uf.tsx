// A harness parent. Each `scenario` renders a button that opens the palette, a text field of the page's
// own, and the palette:
//
// - `default`: `open` and `text` bound, with the props a spec gives it.
// - `unbound`: neither bound, so only the shortcut opens it.
// - `slots`: an icon for each command, and a command's text drawn by the page.
// - `attributes`: a class, a style, a `title` and a test id on the palette.
// - `form`: the palette and the text field inside a form that has a submit button.
// - `dialog`: the palette beside a Dialog of the page's own, open from the start.
// - `twins`: a second palette with the same shortcut.
//
// `opened` and `typed` set `open` and `text` from the start. With `leaves`, the palette is only in the
// page while it's open. Each press of the page's `next` button makes the next of the `steps`.
//
// It emits `run` with the command's value and the `id` of what has focus, `openChange`, `textChange`
// and `submit`.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ICommandPalette from "../../../src/components/command-palette/styled/ICommandPalette.uf.tsx";
import type { CommandItem } from "../../../src/components/command-palette/types.ts";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";

/** One change the page makes to its palette. */
export interface CommandPaletteStep {
	commands?: Array<CommandItem>;
	openShortcut?: string;
	resultsFor?: string;
	loading?: boolean;
	open?: boolean;
	text?: string;
	/** Takes the palette out of the page. */
	gone?: boolean;
}

export interface CommandPaletteCaseProps {
	scenario?: "default" | "unbound" | "slots" | "attributes" | "form" | "dialog" | "twins";
	commands?: Array<CommandItem>;
	title?: string;
	label?: string;
	placeholder?: string;
	openShortcut?: string;
	filter?: boolean;
	resultsFor?: string;
	loading?: boolean;
	size?: "sm" | "md" | "lg";
	closeLabel?: string;
	backLabel?: string;
	emptyLabel?: string;
	loadingLabel?: string;
	resultLabel?: string;
	resultsLabel?: string;
	opened?: boolean;
	typed?: string;
	leaves?: boolean;
	/** What the page changes at each press of its `next` button, over the props above. */
	steps?: Array<CommandPaletteStep>;
}

const defaults: Array<CommandItem> = [
	{
		label: "Project",
		commands: [
			{ value: "new", label: "New project", keywords: ["create", "add"], shortcut: "⌘N" },
			{ value: "duplicate", label: "Duplicate project" },
			{ value: "archive", label: "Archive project", disabled: true },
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
		label: "Account",
		commands: [
			{ value: "settings", label: "Open settings" },
			{ value: "sign-out", label: "Sign out everywhere" },
		],
	},
];

export default function CommandPaletteCase({
	scenario = "default",
	commands,
	title,
	label,
	placeholder,
	openShortcut,
	filter = true,
	resultsFor,
	loading = false,
	size,
	closeLabel,
	backLabel,
	emptyLabel,
	loadingLabel,
	resultLabel,
	resultsLabel,
	opened = false,
	typed = "",
	leaves = false,
	steps = [],
}: CommandPaletteCaseProps) {
	const emit = defineEmits<{
		run: [value: string, focused: string];
		openChange: [open: boolean];
		textChange: [text: string];
		submit: [];
	}>();
	const open = ref(opened);
	const text = ref(typed);
	const city = ref("Lyon");

	/** What the steps so far have changed. */
	const now = ref<CommandPaletteStep>({});
	const taken = ref(0);

	watch(
		() => open.value,
		(value) => emit("openChange", value),
	);
	watch(
		() => text.value,
		(value) => emit("textChange", value),
	);

	function show() {
		open.value = true;
	}

	function next() {
		const step = steps[taken.value] ?? {};
		taken.value += 1;
		now.value = { ...now.value, ...step };
		if (step.open !== undefined) {
			open.value = step.open;
		}
		if (step.text !== undefined) {
			text.value = step.text;
		}
	}

	function run(value: string) {
		emit("run", value, document.activeElement?.id ?? "");
	}

	function submit(event: Event) {
		event.preventDefault();
		emit("submit");
	}

	return (
		<div style="padding: 24px">
			<IButton id="opener" label="Find a command" onClick={show} />
			<input id="note" aria-label="Note" />
			<button type="button" id="next" onClick={next}>
				Next
			</button>
			{scenario === "default" && !now.value.gone && (!leaves || open.value) ? (
				<ICommandPalette
					id="palette"
					commands={now.value.commands ?? commands ?? defaults}
					title={title}
					label={label}
					placeholder={placeholder}
					openShortcut={now.value.openShortcut ?? openShortcut}
					filter={filter}
					resultsFor={now.value.resultsFor ?? resultsFor}
					loading={now.value.loading ?? loading}
					size={size}
					closeLabel={closeLabel}
					backLabel={backLabel}
					emptyLabel={emptyLabel}
					loadingLabel={loadingLabel}
					resultLabel={resultLabel}
					resultsLabel={resultsLabel}
					v-model:open={open.value}
					v-model:text={text.value}
					onRun={run}
				/>
			) : null}
			{scenario === "unbound" ? (
				<ICommandPalette id="palette" commands={commands ?? defaults} onRun={run} />
			) : null}
			{scenario === "slots" ? (
				<ICommandPalette
					id="palette"
					commands={commands ?? defaults}
					v-model:open={open.value}
					onRun={run}
				>
					{{
						icon: (scope) => <i class="command-icon">{scope.command.value.slice(0, 1)}</i>,
						command: (scope) => (
							<b class="command-text">
								{scope.command.label}
								{scope.active ? " (now)" : ""}
							</b>
						),
					}}
				</ICommandPalette>
			) : null}
			{scenario === "attributes" ? (
				<ICommandPalette
					id="palette"
					commands={commands ?? defaults}
					size="sm"
					class="brand-palette"
					style="--brand: 1"
					title="Commands"
					data-testid="app-palette"
				/>
			) : null}
			{scenario === "form" ? (
				<form
					id="order"
					aria-label="Order"
					onSubmit={submit}
					onChange={() => emit("textChange", "form")}
				>
					<input name="city" aria-label="City" v-model={city.value} />
					<ICommandPalette
						id="palette"
						commands={commands ?? defaults}
						v-model:open={open.value}
						onRun={run}
					/>
					<IButton type="submit" label="Send" />
				</form>
			) : null}
			{scenario === "dialog" ? (
				<>
					<ICommandPalette id="palette" commands={commands ?? defaults} onRun={run} />
					<IDialog
						id="profile"
						title="Edit profile"
						open={open.value}
						onClose={() => {
							open.value = false;
						}}
					>
						{{ default: () => <input id="name" aria-label="Full name" /> }}
					</IDialog>
				</>
			) : null}
			{scenario === "twins" ? (
				<>
					<ICommandPalette id="palette" commands={commands ?? defaults} />
					<ICommandPalette id="second" commands={commands ?? defaults} />
				</>
			) : null}
		</div>
	);
}
