import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

const counts = [0, 1, 2] as const;

/**
 * Twenty pages, with 0, 1 and 2 of them on each side of the current one.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationRange() {
	const page = ref(5);
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:md">
			{counts.map((siblings) => (
				<IPagination
					key={siblings}
					pages={20}
					siblings={siblings}
					label={`Orders, ${siblings} siblings`}
					v-model:page={page.value}
				/>
			))}
		</div>
	);
}
