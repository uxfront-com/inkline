import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

/**
 * Every word in Arabic, from right to left. The arrows turn around on their own.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationLanguages() {
	const page = ref(2);
	return (
		<div dir="rtl" lang="ar">
			<IPagination
				pages={10}
				label="صفحات الطلبات"
				previousLabel="السابق"
				nextLabel="التالي"
				pageLabel="الصفحة {page}"
				changedLabel="الصفحة {page} من {pages}"
				v-model:page={page.value}
			/>
		</div>
	);
}
