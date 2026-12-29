// A Toolbar whose Delete keeps its room while there's nothing to delete, so the other tools don't move.
import { ref } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IToolbar from "../../../src/components/toolbar/styled/IToolbar.uf.tsx";

export default function ToolbarFadedToolCase() {
	const isGone = ref(false);
	return (
		<div>
			<button type="button" data-test="before">
				Before
			</button>
			<IToolbar label="Message">
				<IButton label="Move" />
				<IButton label="Delete" class={isGone.value ? "faded" : ""} />
				<IButton label="Copy" />
			</IToolbar>
			<button type="button" data-test="after">
				After
			</button>
			<button
				type="button"
				data-test="gone"
				onClick={() => {
					isGone.value = !isGone.value;
				}}
			>
				Hide or show Delete
			</button>
		</div>
	);
}
