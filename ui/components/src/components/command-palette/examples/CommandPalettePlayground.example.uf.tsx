import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import { commandIcons, commandName, commands } from "./commands";

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * An app's commands, in groups, with icons and shortcuts. Open it with the button, or with ⌘K or
 * Ctrl+K, then type a few letters and press Enter. The page says what ran.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPalettePlayground() {
	const open = ref(false);
	const said = ref("");

	function run(value: string) {
		said.value = `${commandName(value)} ran`;
	}

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _justify-content:center _gap:sm _min-height:[30rem]">
			<IButton label="Search commands" onClick={() => (open.value = true)} />
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{said.value}
			</p>
			<ICommandPalette
				id="playground-commands"
				commands={commands}
				v-model:open={open.value}
				onRun={(value: string) => run(value)}
			>
				{{
					icon: (scope) => (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d={commandIcons[scope.command.value]} />
						</svg>
					),
				}}
			</ICommandPalette>
		</div>
	);
}
