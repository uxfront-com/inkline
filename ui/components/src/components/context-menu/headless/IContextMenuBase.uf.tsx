import {
	computed,
	defineEmits,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	provide,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { DropdownMenuIdKey } from "../../dropdown-menu/headless/IDropdownMenuBase.uf.tsx";
import {
	connectContextMenu,
	contextMenuCloseReason,
	contextMenuProblems,
	disconnectContextMenu,
	OPEN_EVENT,
} from "../layer";
import type { ContextMenuBaseProps } from "../types.ts";

// A `popover="manual"` element with `role="menu"`, which opens on a right-click, a long press,
// `Shift+F10` or the Menu key, on the things in its area. It's `manual` since Firefox and Safari close
// an `auto` one as the button that opened it lifts, so `layer.ts` closes it too. It isn't modal, and it
// adds no role and no name to its area or its things. Until it mounts, and on Astro, which runs no
// client code, the browser's own menu opens there.
//
// Its items are the Dropdown Menu's, which read its `id` from the context, for the ids they build.
// Render it inside the Dialog when its things are in one.
export default function IContextMenuBase({ id, area, label }: ContextMenuBaseProps) {
	const emit = defineEmits<{
		/**
		 * It's about to show, or to move to another thing, with that thing's `data-context-value`, so
		 * you can change the items first.
		 */
		open: [value: string];
		// It closed, and why. The reasons are `ContextMenuCloseReason`'s, written out, since the
		// compiler reads no imported type here.
		close: [reason: "escape" | "outside" | "select" | "tab" | "closed"];
	}>();
	/** The Dropdown Menu's items, groups and separators, and nothing else. */
	const slots = defineSlots<{ default?(): Element }>();
	const root = useTemplateRef<HTMLDivElement>();
	const state = ref<"open" | "closed">("closed");
	const menuId = computed(() => id);
	provide(DropdownMenuIdKey, menuId);
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let listeners: AbortController | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		listeners = new AbortController();
		el.addEventListener(
			OPEN_EVENT,
			(event) => {
				emit("open", (event as CustomEvent<string>).detail);
			},
			{ signal: listeners.signal },
		);
		connectContextMenu(el, area);
		if (isDev) {
			for (const problem of contextMenuProblems(el)) console.warn(`[IContextMenu] ${problem}`, el);
		}
	});

	watch(
		() => area,
		() => {
			if (element) connectContextMenu(element, area);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		listeners?.abort();
		if (element) disconnectContextMenu(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			id={id}
			role="menu"
			aria-label={label}
			popover="manual"
			data-state={state.value}
			onToggle={(event: ToggleEvent) => {
				// Its last `toggle` can arrive after it has gone.
				if (!element) return;
				const opened = event.newState === "open";
				state.value = opened ? "open" : "closed";
				const reason = opened ? null : contextMenuCloseReason(event.currentTarget as HTMLElement);
				if (reason) emit("close", reason);
			}}
		>
			{slots.default?.()}
		</div>
	);
}
