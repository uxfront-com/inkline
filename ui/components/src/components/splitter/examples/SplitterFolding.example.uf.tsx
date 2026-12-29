import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ILink from "../../link/styled/ILink.uf.tsx";
import ISplitter from "../styled/ISplitter.uf.tsx";
import { english } from "./files";

import "./SplitterFolding.css";

/**
 * A list that folds from the handle, and from a button of the app's. Either one brings it back at its size.
 *
 * @requires interactivity
 * @category Components/Layout/Splitter
 */
export default function SplitterFolding() {
	const width = ref(35);
	const folded = ref(false);
	return (
		<div class="_width:full">
			<ISplitter
				label={english.label}
				foldable="start"
				v-model:value={width.value}
				v-model:folded={folded.value}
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
							<IButton
								class="splitter-fold-files"
								color="neutral"
								variant="outline"
								size="sm"
								label={folded.value ? "Show files" : "Hide files"}
								onClick={() => {
									folded.value = !folded.value;
								}}
							/>
							<p class="_margin:[0] _font-weight:semibold">{english.heading}</p>
							<p class="_margin:[0]">{english.text}</p>
						</div>
					),
				}}
			</ISplitter>
		</div>
	);
}
