import {
	computed,
	defineEmits,
	defineModel,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	provide,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element, InjectionKey, Ref } from "@uxfront/unframework";

import { isMenuOpen } from "../../../options/menu";
import { connectMenu, disconnectMenu, menuCloseReason, menuProblems, setMenuOpen } from "../layer";
import type { DropdownMenuBaseProps } from "../types.ts";

/** The menu's `id`, which every id inside it starts with. */
export const DropdownMenuIdKey: InjectionKey<Ref<string>> = Symbol("dropdown-menu.id");

// A `popover="auto"` element with `role="menu"`, so a button with `popovertarget` opens it, and the
// browser closes it on `Escape` and on a press outside, before any script loads. It isn't modal:
// nothing around it is hidden, and it's rendered right after its trigger, so `Tab` and a screen
// reader's swipes reach it next. Render it right after its trigger.
//
// `layer.ts` adds what the browser leaves out, from where it's placed to the keys, and this component
// follows along: `data-state`, `open` and `close` all come from the element's own `toggle` event.
// Until the component mounts, and on Astro, which runs no client code, its CSS places it.
//
// It's named by its trigger, whose `id` is `<id>-trigger` unless it has one of its own. Its items,
// groups and separators read its `id` from the context, for the ids they build from their words.
export default function IDropdownMenuBase({ id, placement = "bottom" }: DropdownMenuBaseProps) {
	// It closed, and why. It never fires when you closed it with `open`. The reasons are
	// `DropdownMenuCloseReason`'s, written out, since the compiler reads no imported type here.
	const emit = defineEmits<{
		close: [reason: "escape" | "outside" | "select" | "tab" | "trigger" | "closed"];
	}>();
	const open = defineModel<boolean>("open", { default: false });
	/** The items, groups and separators. Nothing else, since a menu holds only actions and options. */
	const slots = defineSlots<{ default?(): Element }>();
	const root = useTemplateRef<HTMLDivElement>();
	const state = ref<"open" | "closed">("closed");
	const menuId = computed(() => id);
	provide(DropdownMenuIdKey, menuId);
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		connectMenu(el);
		if (isMenuOpen(el)) {
			// Its trigger opened it before this ran.
			state.value = "open";
			open.value = true;
		} else if (open.value) {
			setMenuOpen(el, true);
		}
		if (isDev) {
			for (const problem of menuProblems(el)) console.warn(`[IDropdownMenu] ${problem}`, el);
		}
	});

	watch(
		() => open.value,
		(next) => {
			if (element) setMenuOpen(element, next);
		},
		{ flush: "post" },
	);

	watch(
		() => placement,
		() => {
			if (element) connectMenu(element);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectMenu(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			id={id}
			role="menu"
			aria-labelledby={`${id}-trigger`}
			popover="auto"
			data-state={state.value}
			data-placement={placement}
			onToggle={(event: ToggleEvent) => {
				// Its last `toggle` can arrive after it has gone.
				if (!element) return;
				const opened = event.newState === "open";
				state.value = opened ? "open" : "closed";
				open.value = opened;
				const reason = opened ? null : menuCloseReason(event.currentTarget as HTMLElement);
				if (reason) emit("close", reason);
			}}
		>
			{slots.default?.()}
		</div>
	);
}
