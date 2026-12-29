import "virtual:styleframe.css";
import IList from "../styled/IList.uf.tsx";
import { ICONS } from "./icons";

const FILES = [
	{ id: "budget", label: "Budget.xlsx", description: "Changed by Ada", meta: "24 KB" },
	{ id: "contract", label: "Contract.pdf", description: "Changed by Alan", meta: "1.2 MB" },
];
const LISTS = (["sm", "md", "lg"] as const).flatMap((size) => [
	{ key: size, size, divided: false, label: `Files, ${size}` },
	{ key: `${size}-divided`, size, divided: true, label: `Files, ${size} with lines` },
]);

/**
 * The three sizes, each without lines between its rows and then with them.
 *
 * @category Components/Data Display/List
 */
export default function ListSizes() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(16rem,100%),1fr))] _gap:md _width:[100%]">
			{LISTS.map((list) => (
				<IList
					key={list.key}
					items={FILES}
					size={list.size}
					divided={list.divided}
					label={list.label}
				>
					{{
						media: ({ item }) => (
							<svg
								data-file={item.id}
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d={ICONS.file} />
							</svg>
						),
					}}
				</IList>
			))}
		</div>
	);
}
