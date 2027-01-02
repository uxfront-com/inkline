// A harness parent for the headless placeholder, with no recipe. `plain` passes the label on. `slot`
// fills the default slot, over a label and with none. `root` gives it attributes, a ref and a listener
// of the page's own.
import { defineEmits, useTemplateRef } from "@uxfront/unframework";

import IPlaceholderBase from "../../../src/components/placeholder/headless/IPlaceholderBase.uf.tsx";

export default function PlaceholderBaseCase({
	scenario = "plain",
	label,
}: {
	scenario?: "plain" | "slot" | "root";
	label?: string;
}) {
	const emit = defineEmits<{ copy: [] }>();
	const root = useTemplateRef<HTMLDivElement>();

	return (
		<div>
			{scenario === "plain" ? <IPlaceholderBase label={label} /> : null}
			{scenario === "slot" ? (
				<>
					<IPlaceholderBase label="Not this">
						Map, from <a href="#brief">the brief</a>
					</IPlaceholderBase>
					<IPlaceholderBase>
						<strong>Chart</strong>
					</IPlaceholderBase>
				</>
			) : null}
			{scenario === "root" ? (
				<>
					<button type="button" onClick={() => root.value?.classList.add("reached")}>
						Reach
					</button>
					<IPlaceholderBase
						ref={root}
						id="mine"
						class="mine"
						lang="en"
						aria-hidden="true"
						label="Hero image"
						onCopy={() => emit("copy")}
					/>
				</>
			) : null}
		</div>
	);
}
