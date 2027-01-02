import {
	computed,
	defineSlots,
	onMounted,
	onUnmounted,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { DataTableRootBaseProps } from "../types.ts";
import { announce, prepareAnnouncer, releaseAnnouncer } from "./announcer";
import { searchMessage, searchText } from "./data";
import { followFocus } from "./focus";

// The frame around a data table's search, its bar of bulk actions, its table and its pages. It says
// how many rows a search leaves, once and on all pages, and keeps focus in the table when the control
// people were on goes. It draws none of what's in it, so a look keeps its own state and puts what it
// likes in the default slot.
//
// The table inside says when its own rows come, go, load and fail. Give it the count of all pages in
// its `loadedLabel`, since it knows only the rows of the page.
//
// Every attribute it doesn't declare lands on the root. On Astro, which runs no client code, it's a
// `<div>` and says nothing.
export default function IDataTableRootBase({
	query,
	view,
	loading = false,
	error,
	loadedLabel = "{count} rows",
}: DataTableRootBaseProps) {
	const slots = defineSlots<{ default?(): Element }>();
	const root = useTemplateRef<HTMLDivElement>();
	const now = computed(() => ({
		query: searchText(query),
		count: view.count,
		loading,
		error: error ?? "",
	}));
	const label = computed(() => loadedLabel);
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let unfollow: (() => void) | undefined;
	let known = { query: searchText(query), count: view.count, loading, error: error ?? "" };

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		// The live region has to be in the page before the first message, and people get here first.
		el.addEventListener("focusin", () => prepareAnnouncer(el), { once: true });
		unfollow = followFocus(el);
	});
	// Once the rows it speaks of are in the page.
	watch(
		() => now.value,
		(next) => {
			const message = searchMessage(known, next, label.value);
			known = next;
			if (element && message) announce(element, message);
		},
		{ flush: "post" },
	);
	onUnmounted(() => {
		unfollow?.();
		if (element) releaseAnnouncer(element);
		element = undefined;
	});

	return (
		<div ref={root} data-loading={loading ? "" : undefined}>
			{slots.default?.()}
		</div>
	);
}
