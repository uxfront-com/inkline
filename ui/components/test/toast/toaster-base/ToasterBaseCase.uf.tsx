// A harness parent: a Save button, a Close-all button, and the headless Toaster with your props,
// a class, an attribute and a `mouseenter` listener of its own, which it emits as `hover`. With
// `toaster` set to `false`, the Toaster leaves the page.
import { defineEmits } from "@uxfront/unframework";

import IToasterBase from "../../../src/components/toast/headless/IToasterBase.uf.tsx";
import type { ToasterProps } from "../../../src/components/toast/types.ts";

export interface ToasterBaseCaseProps extends ToasterProps {
	/** Renders the Toaster. */
	toaster?: boolean;
}

export default function ToasterBaseCase({
	label,
	hotkey,
	max,
	duration,
	closeLabel,
	typeLabels,
	actionHint,
	toaster = true,
}: ToasterBaseCaseProps) {
	const emit = defineEmits<{ hover: [] }>();

	return (
		<div>
			<button type="button" id="save">
				Save
			</button>
			{toaster ? (
				<IToasterBase
					label={label}
					hotkey={hotkey}
					max={max}
					duration={duration}
					closeLabel={closeLabel}
					typeLabels={typeLabels}
					actionHint={actionHint}
					class="mine"
					data-testid="toasts"
					onMouseenter={() => emit("hover")}
				/>
			) : null}
		</div>
	);
}
