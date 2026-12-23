import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";

const clients = [
	{
		id: "clients",
		label: "Clients",
		children: [
			{
				id: "northwind",
				label: "Northwind",
				children: [
					{
						id: "contracts",
						label: "Contracts",
						children: [
							{
								id: "2026",
								label: "2026",
								children: [
									{
										id: "agreement",
										label: "northwind-framework-agreement-signed-by-both-parties-v12.pdf",
									},
								],
							},
						],
					},
				],
			},
		],
	},
];

/**
 * Five levels, with a name of 60 characters in the last. It wraps, and breaks where it has no spaces,
 * so it's never cut off.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewNames() {
	const expanded = ref(["clients", "northwind", "contracts", "2026"]);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<ITreeView
				class="_width:[100%] _max-width:[16rem]"
				label="Client files"
				items={clients}
				v-model:expanded={expanded.value}
			/>
		</div>
	);
}
