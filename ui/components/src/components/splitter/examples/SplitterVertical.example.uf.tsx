import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISplitter from "../styled/ISplitter.uf.tsx";
import { english } from "./files";

const LINES = ["12 tests passed", "1 test failed: opens at 8 on weekdays", "Ran in 2 seconds"];

/**
 * One panel over the other, like a text over its test results. A class sets its height, since its panels have none.
 *
 * @requires interactivity
 * @category Components/Layout/Splitter
 */
export default function SplitterVertical() {
	const height = ref(60);
	return (
		<div class="_width:full">
			<ISplitter
				class="_height:[20rem]"
				label="Editor height"
				orientation="vertical"
				v-model:value={height.value}
			>
				{{
					start: () => (
						<div class="_display:grid _gap:sm _justify-items:[start] _padding:md _font-size:sm">
							<p class="_margin:[0] _font-weight:semibold">{english.heading}</p>
							<p class="_margin:[0]">{english.text}</p>
						</div>
					),
					end: () => (
						<ul
							role="list"
							aria-label="Test results"
							class="_display:grid _gap:xs _margin:[0] _padding:md _list-style-type:none _font-family:mono _font-size:sm"
						>
							{LINES.map((line) => (
								<li key={line}>{line}</li>
							))}
						</ul>
					),
				}}
			</ISplitter>
		</div>
	);
}
