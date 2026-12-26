import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

const sizes = ["sm", "md", "lg"] as const;

/**
 * The three sizes. On a touch screen, each control is at least 44px wide and tall in all of them.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationSizes() {
	const page = ref(2);
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:md">
			{sizes.map((size) => (
				<IPagination
					key={size}
					pages={5}
					size={size}
					label={`Orders, ${size}`}
					v-model:page={page.value}
				/>
			))}
		</div>
	);
}
