import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

const LAST = 6;

/**
 * Nobody knows how many pages there are, only whether there's another. This one ends at 6.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationUnknown() {
	const page = ref(1);
	return <IPagination hasNext={page.value < LAST} label="Activity" v-model:page={page.value} />;
}
