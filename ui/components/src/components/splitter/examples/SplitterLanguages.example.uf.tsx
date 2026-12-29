import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import ISplitter from "../styled/ISplitter.uf.tsx";
import { german, persian } from "./files";

/**
 * German, and Persian, right to left and with its own digits. `locale` writes the percentage, `labels` has the
 * Splitter's words, and the page's `dir` mirrors the panels and the arrow keys.
 *
 * @requires interactivity
 * @category Components/Layout/Splitter
 */
export default function SplitterLanguages() {
	const germanWidth = ref(40);
	const persianWidth = ref(40);
	return (
		<div class="_display:grid _gap:lg _width:full">
			<ISplitter
				lang="de"
				locale="de-DE"
				labels={german.labels}
				label={german.label}
				foldable="start"
				v-model:value={germanWidth.value}
			>
				{{
					start: () => (
						<ul
							role="list"
							aria-label={german.list}
							class="_display:grid _gap:sm _margin:[0] _padding:md _list-style-type:none _font-size:sm"
						>
							{german.names.map((name) => (
								<li key={name}>
									<ILink href={`#${name}`}>{name}</ILink>
								</li>
							))}
						</ul>
					),
					end: () => (
						<div class="_display:grid _gap:sm _justify-items:[start] _padding:md _font-size:sm">
							<p class="_margin:[0] _font-weight:semibold">{german.heading}</p>
							<p class="_margin:[0]">{german.text}</p>
						</div>
					),
				}}
			</ISplitter>
			<ISplitter
				lang="fa"
				dir="rtl"
				locale="fa-IR"
				labels={persian.labels}
				label={persian.label}
				foldable="start"
				v-model:value={persianWidth.value}
			>
				{{
					start: () => (
						<ul
							role="list"
							aria-label={persian.list}
							class="_display:grid _gap:sm _margin:[0] _padding:md _list-style-type:none _font-size:sm"
						>
							{persian.names.map((name) => (
								<li key={name}>
									<ILink href={`#${name}`}>{name}</ILink>
								</li>
							))}
						</ul>
					),
					end: () => (
						<div class="_display:grid _gap:sm _justify-items:[start] _padding:md _font-size:sm">
							<p class="_margin:[0] _font-weight:semibold">{persian.heading}</p>
							<p class="_margin:[0]">{persian.text}</p>
						</div>
					),
				}}
			</ISplitter>
		</div>
	);
}
