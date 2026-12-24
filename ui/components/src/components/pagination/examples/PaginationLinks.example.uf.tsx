import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

/**
 * A page with an address each, behind a click listener like a router's: it leaves a click that opens
 * another tab to the browser, and otherwise shows the page itself.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationLinks() {
	const page = ref(1);
	const nav = useTemplateRef<HTMLElement>();

	onMounted(() => {
		nav.value?.addEventListener("click", (event) => {
			const link = (event.target as Element).closest("a[href]");
			const elsewhere =
				event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
			if (!link || elsewhere) return;
			event.preventDefault();
			page.value = Number(link.getAttribute("data-page"));
		});
	});

	// Without the `<div>`, Qwik would put a hidden `<script>` beside the row.
	return (
		<div>
			<IPagination
				ref={nav}
				pages={10}
				href="#orders-page-{page}"
				label="Orders"
				v-model:page={page.value}
			/>
		</div>
	);
}
