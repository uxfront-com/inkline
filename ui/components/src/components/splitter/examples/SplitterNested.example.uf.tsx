import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import ISplitter from "../styled/ISplitter.uf.tsx";
import { english } from "./files";

/**
 * Three panels, with a vertical Splitter in the end panel of another. Each handle moves on its own, and the
 * inner one keeps its share when the outer one changes.
 *
 * @requires interactivity
 * @category Components/Layout/Splitter
 */
export default function SplitterNested() {
	const width = ref(30);
	return (
		<div class="_width:full">
			<ISplitter label={english.label} v-model:value={width.value}>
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
						<ISplitter
							class="_height:full _min-height:[18rem]"
							label="File height"
							orientation="vertical"
						>
							{{
								start: () => (
									<div class="_display:grid _gap:sm _justify-items:[start] _padding:md _font-size:sm">
										<p class="_margin:[0] _font-weight:semibold">{english.heading}</p>
										<p class="_margin:[0]">{english.text}</p>
									</div>
								),
								end: () => (
									<div class="_display:grid _gap:sm _padding:md _font-size:sm">
										<p class="_margin:[0] _font-weight:semibold">Comments</p>
										<p class="_margin:[0]">Are we open on December 26?</p>
									</div>
								),
							}}
						</ISplitter>
					),
				}}
			</ISplitter>
		</div>
	);
}
