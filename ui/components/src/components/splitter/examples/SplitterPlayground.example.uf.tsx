import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import ISplitter from "../styled/ISplitter.uf.tsx";
import { english } from "./files";

/**
 * A file list beside its text. Drag the handle, or press it and use its two buttons. `Enter` folds the list.
 *
 * @requires interactivity
 * @category Components/Layout/Splitter
 */
export default function SplitterPlayground() {
	return (
		<div class="_width:full">
			<ISplitter class="_height:[20rem]" label={english.label} foldable="start">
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
		</div>
	);
}
