import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { Command } from "../types.ts";

const colors = ["neutral", "light", "dark"] as const;
const variants = ["solid", "soft", "subtle"] as const;
const panels = colors.flatMap((color) =>
	variants.map((variant) => ({ name: `${color}-${variant}`, color, variant })),
);
const commands: Array<Command> = [
	{ value: "new", label: "New project", shortcut: "⌘N" },
	{
		value: "assign",
		label: "Assign to…",
		shortcut: "⌘E",
		page: [
			{ value: "ada", label: "Ada Lovelace" },
			{ value: "grace", label: "Grace Hopper" },
		],
	},
	{ value: "delete", label: "Delete project", disabled: true },
];

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * The palette on each of the Dialog's nine panels, one for each color and variant.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteColors() {
	const open = ref(false);
	const color = ref<"neutral" | "light" | "dark">("neutral");
	const variant = ref<"solid" | "soft" | "subtle">("solid");

	function show(nextColor: (typeof colors)[number], nextVariant: (typeof variants)[number]) {
		color.value = nextColor;
		variant.value = nextVariant;
		open.value = true;
	}

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-content:center _gap:sm _max-width:[32rem] _min-height:[26rem] _margin-inline:[auto]">
			{panels.map((panel) => (
				<div key={panel.name}>
					<IButton
						variant="outline"
						data-open={panel.name}
						label={`${panel.color} ${panel.variant}`}
						onClick={() => show(panel.color, panel.variant)}
					/>
				</div>
			))}
			<ICommandPalette
				id="colors-commands"
				color={color.value}
				variant={variant.value}
				placeholder="Type a command"
				commands={commands}
				v-model:open={open.value}
			/>
		</div>
	);
}
