import { ref } from "@uxfront/unframework";

import ISplitterBase from "../../../src/components/splitter/headless/ISplitterBase.uf.tsx";

export interface SplitterBaseCaseProps {
	/** Where the app starts it, as it would from a size it saved. */
	value?: number;
	folded?: boolean;
	foldable?: "start" | "end";
	orientation?: "horizontal" | "vertical";
	/** The page's own words, class and attributes. */
	custom?: boolean;
}

export default function SplitterBaseCase({
	value = 50,
	folded = false,
	foldable,
	orientation,
	custom = false,
}: SplitterBaseCaseProps) {
	const size = ref(value);
	const away = ref(folded);
	return (
		<div>
			{custom ? (
				<ISplitterBase
					class="splitter page"
					id="files"
					data-page="flat"
					aria-describedby="hint"
					label="Breite der Liste"
					locale="de-DE"
					labels={{
						value: "{percent} breit",
						folded: "Eingeklappt",
						decrease: "{label} verkleinern",
						increase: "{label} vergrößern",
					}}
				>
					{{ start: () => <a href="#menu">Speisekarte</a>, end: () => <p>Text</p> }}
				</ISplitterBase>
			) : (
				<ISplitterBase
					class="splitter"
					label="File list width"
					orientation={orientation}
					foldable={foldable}
					v-model:value={size.value}
					v-model:folded={away.value}
				>
					{{ start: () => <a href="#menu">Menu</a>, end: () => <p>Text</p> }}
				</ISplitterBase>
			)}
			<p id="hint">Drag to resize</p>
		</div>
	);
}
