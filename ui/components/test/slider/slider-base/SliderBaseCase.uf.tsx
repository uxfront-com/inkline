// The headless Slider, with attributes, a class, a listener and a ref of its parent's, and a range
// beside it whose track and thumbs come from the `parts` slot. "Read the ref" says what the ref holds.
import { ref, useTemplateRef } from "@uxfront/unframework";

import ISliderBase from "../../../src/components/slider/headless/ISliderBase.uf.tsx";

export default function SliderBaseCase({ size }: { size?: "sm" | "md" }) {
	const speed = ref(3);
	const said = ref("");
	const root = useTemplateRef<HTMLDivElement>();
	return (
		<div>
			<ISliderBase
				ref={root}
				class="mine"
				title="Playback"
				data-testid="speed"
				size={size}
				max={10}
				ariaLabel="Speed"
				v-model:value={speed.value}
				onClick={() => {
					said.value = "clicked";
				}}
			/>
			<ISliderBase range={true} ariaLabel="Dauer" labels={{ start: "Kürzeste", end: "Längste" }}>
				{{
					parts: () => (
						<span data-slot="track" aria-hidden="true">
							my track
						</span>
					),
				}}
			</ISliderBase>
			<button
				type="button"
				onClick={() => {
					said.value = root.value?.title ?? "nothing";
				}}
			>
				Read the ref
			</button>
			<output>{said.value}</output>
		</div>
	);
}
