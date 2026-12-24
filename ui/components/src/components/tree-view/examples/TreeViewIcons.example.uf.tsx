import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";
import { files, icons } from "./content";

/**
 * A folder that opens with its branch, and an icon for each file. Icons are hidden from screen
 * readers, since the item already says whether it's open.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewIcons() {
	const expanded = ref(["docs"]);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<ITreeView
				class="_width:[100%] _max-width:[20rem]"
				label="Files"
				items={files}
				v-model:expanded={expanded.value}
			>
				{{
					icon: (scope) => (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path
								d={
									scope.item.children ? (scope.open ? icons.folderOpen : icons.folder) : icons.file
								}
							/>
						</svg>
					),
				}}
			</ITreeView>
		</div>
	);
}
