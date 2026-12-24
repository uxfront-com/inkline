import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

const variants = ["solid", "outline", "soft", "subtle", "ghost", "link"] as const;

/**
 * The six variants, each on page 2. The current page is filled in all of them.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationVariants() {
	const page = ref(2);
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:md">
			{variants.map((variant) => (
				<IPagination
					key={variant}
					pages={5}
					variant={variant}
					label={`Orders, ${variant}`}
					v-model:page={page.value}
				/>
			))}
		</div>
	);
}
