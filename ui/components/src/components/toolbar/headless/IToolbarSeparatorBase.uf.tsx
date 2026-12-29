import { inject, ref } from "@uxfront/unframework";

import { ToolbarOrientationKey } from "./IToolbarBase.uf.tsx";

// A line between tools, across the way the toolbar runs. It never takes focus, so the arrow keys pass
// it by. A separator is horizontal unless it says otherwise, so in a column it says nothing.
export default function IToolbarSeparatorBase() {
	const fallback = ref("horizontal");
	const direction = inject(ToolbarOrientationKey, fallback);

	return (
		<div
			role="separator"
			aria-orientation={direction.value === "vertical" ? undefined : "vertical"}
			data-slot="separator"
		/>
	);
}
