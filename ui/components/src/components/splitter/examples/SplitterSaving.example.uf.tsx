import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import ISplitter from "../styled/ISplitter.uf.tsx";
import { english } from "./files";

/**
 * What the app would save, after each `commit`. Start from it the next time, and the page opens at that size.
 *
 * @requires interactivity
 * @category Components/Layout/Splitter
 */
export default function SplitterSaving() {
	const value = ref(35);
	const folded = ref(false);
	const saved = ref({ value: 35, folded: false });
	return (
		<div class="_display:grid _gap:md _width:full">
			<ISplitter
				label={english.label}
				foldable="start"
				v-model:value={value.value}
				v-model:folded={folded.value}
				onCommit={(size: { value: number; folded: boolean }) => {
					saved.value = size;
				}}
			>
				{{
					start: () => (
						<ul
							role="list"
							aria-label={english.list}
							class="_display:grid _gap:sm _margin:[0] _padding:md _list-style-type:none _font-size:sm"
						>
							{english.names.map((name) => (
								<li key={name}>
									<ILink href={`#${name}`}>{name}</ILink>
								</li>
							))}
						</ul>
					),
					end: () => (
						<div class="_display:grid _gap:sm _justify-items:[start] _padding:md _font-size:sm">
							<p class="_margin:[0] _font-weight:semibold">{english.heading}</p>
							<p class="_margin:[0]">{english.text}</p>
						</div>
					),
				}}
			</ISplitter>
			<p class="_margin:[0] _font-size:sm">
				To save: <code>{JSON.stringify(saved.value)}</code>
			</p>
		</div>
	);
}
