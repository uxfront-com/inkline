import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import { commands } from "./commands";

const sizes = ["sm", "md", "lg"] as const;

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * A button for each size, and the palette it opens. Each one gets as wide as the Dialog of its size.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteSizes() {
	const open = ref(false);
	const size = ref<"sm" | "md" | "lg">("md");

	function show(next: (typeof sizes)[number]) {
		size.value = next;
		open.value = true;
	}

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-content:center _gap:sm _min-height:[30rem]">
			{sizes.map((each) => (
				<div key={each}>
					<IButton variant="outline" label={`Open ${each}`} onClick={() => show(each)} />
				</div>
			))}
			<ICommandPalette
				id="sizes-commands"
				size={size.value}
				commands={commands}
				v-model:open={open.value}
			/>
		</div>
	);
}
