import { onUnmounted, ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { Command } from "../types.ts";

/** How long the server takes, in milliseconds. */
const ANSWER_TIME = 1000;

const suggested: Array<Command> = [
	{ value: "sign-out", label: "Sign out everywhere" },
	{ value: "billing", label: "Billing" },
];
const all: Array<Command> = [
	...suggested,
	{ value: "duplicate", label: "Duplicate project" },
	{ value: "archive", label: "Archive project" },
	{
		value: "assign",
		label: "Assign to…",
		page: [
			{ value: "ada", label: "Ada Lovelace" },
			{ value: "grace", label: "Grace Hopper" },
		],
	},
];

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * Commands that come a second after the text changes, as they could from a server. Type "dupl" and press
 * Enter right away: nothing runs until the results are for "dupl". The page lists what ran.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteServer() {
	const open = ref(false);
	const text = ref("");
	const ran = ref("");
	const commands = ref(suggested);
	const resultsFor = ref("");
	const loading = ref(false);
	let answer: ReturnType<typeof setTimeout> | undefined;

	watch(
		() => text.value,
		(asked) => {
			clearTimeout(answer);
			loading.value = true;
			answer = setTimeout(() => {
				const name = asked.trim().toLowerCase();
				commands.value = name
					? all.filter((command) => command.label.toLowerCase().includes(name))
					: suggested;
				resultsFor.value = asked;
				loading.value = false;
			}, ANSWER_TIME);
		},
	);
	onUnmounted(() => clearTimeout(answer));

	function run(value: string) {
		ran.value = `${ran.value} ${value}`.trim();
	}

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _justify-content:center _gap:sm _min-height:[30rem]">
			<IButton label="Search commands" onClick={() => (open.value = true)} />
			<output class="_min-height:[1.25rem] _font-size:sm _color:text-weak">{ran.value}</output>
			<ICommandPalette
				id="server-commands"
				commands={commands.value}
				filter={false}
				resultsFor={resultsFor.value}
				loading={loading.value}
				v-model:open={open.value}
				v-model:text={text.value}
				onRun={(value: string) => run(value)}
			/>
		</div>
	);
}
