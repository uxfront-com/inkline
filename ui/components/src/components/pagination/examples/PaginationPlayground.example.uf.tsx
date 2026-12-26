import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

/**
 * Ten pages, changed in place, with every prop but `pages` and `page` left to its default.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationPlayground() {
	const page = ref(1);
	return <IPagination pages={10} v-model:page={page.value} />;
}
