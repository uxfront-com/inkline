import { computed, ref, useTemplateRef, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

const PER_PAGE = 3;
const TOTAL = 28;

/**
 * A list whose results change with no new address. When its start is above what people can see, a new page
 * brings it back.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationInPlace() {
	const page = ref(1);
	const orders = computed(() =>
		Array.from({ length: TOTAL }, (_, index) => `Order ${1001 + index}`).slice(
			(page.value - 1) * PER_PAGE,
			page.value * PER_PAGE,
		),
	);
	const list = useTemplateRef<HTMLUListElement>();

	watch(
		() => page.value,
		() => {
			const el = list.value;
			if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
		},
		{ flush: "post" },
	);

	// The list is as tall as a full page, so the row stays put on the last one, which is shorter.
	return (
		<div class="_display:grid _gap:md">
			<ul
				ref={list}
				role="list"
				aria-label="Orders"
				class="_margin:[0] _padding:[0] _list-style:[none] _min-height:[7.5rem]"
			>
				{orders.value.map((order) => (
					<li key={order} class="_display:flex _align-items:center _height:[2.5rem]">
						{order}
					</li>
				))}
			</ul>
			<IPagination
				pages={Math.ceil(TOTAL / PER_PAGE)}
				label="Orders pages"
				v-model:page={page.value}
			/>
		</div>
	);
}
