import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";

const pages = [
	{
		id: "start",
		label: "Getting started",
		href: "#getting-started",
		children: [
			{ id: "install", label: "Install", href: "#install" },
			{ id: "theming", label: "Theming", href: "#theming" },
		],
	},
	{ id: "api", label: "API reference", href: "#api" },
];

/**
 * Items that are links, with the current page marked. A press on a name follows the link, and one on a
 * chevron only opens the branch.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewLinks() {
	const expanded = ref(["start"]);
	const selected = ref(["install"]);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<ITreeView
				class="_width:[100%] _max-width:[20rem]"
				label="Manual"
				items={pages}
				v-model:expanded={expanded.value}
				v-model:selected={selected.value}
			/>
		</div>
	);
}
