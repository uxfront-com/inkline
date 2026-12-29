import {
	computed,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	provide,
	ref,
	useTemplateRef,
} from "@uxfront/unframework";
import type { Element, InjectionKey, Ref } from "@uxfront/unframework";

import { connectToolbar, disconnectToolbar, unsupported } from "../tools";
import type { ToolbarBaseProps } from "../types.ts";

/** Which way the toolbar runs, for the separators in it. */
export const ToolbarOrientationKey: InjectionKey<Ref<string>> = Symbol("toolbar.orientation");

// A row of tools that's one tab stop, with the arrow keys between them. The tools go in as they are,
// and `tools.ts` finds them in the page.
//
// The `toolbar` role promises those keys, and some screen readers hand the arrow keys to the page
// inside one. So until the script runs, and on Astro, which runs none, it's a `group` with the same
// name, and every tool has a tab stop of its own.
export default function IToolbarBase({
	label,
	ariaLabelledby,
	orientation = "horizontal",
}: ToolbarBaseProps) {
	const slots = defineSlots<{
		/** The tools, as they are: buttons, links, checkboxes, Toggle Groups, Selects, and the buttons that open menus and Popovers. */
		default?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	const hasKeys = ref(false);
	const direction = computed(() => orientation);
	provide(ToolbarOrientationKey, direction);
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		connectToolbar(el);
		hasKeys.value = true;
		if (isDev) {
			if (!el.getAttribute("aria-label")?.trim() && !el.hasAttribute("aria-labelledby")) {
				console.warn(
					"[IToolbar] has no name, so screen readers can't say what its tools are for: give it a label, or ariaLabelledby.",
					el,
				);
			}
			for (const control of unsupported(el)) {
				console.warn(
					"[IToolbar] holds a control it doesn't support, which keeps its own keys and tab stop: put it beside the toolbar, or in a Popover.",
					control,
				);
			}
		}
	});

	onUnmounted(() => {
		if (element) disconnectToolbar(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			role={hasKeys.value ? "toolbar" : "group"}
			aria-label={ariaLabelledby ? undefined : label}
			aria-labelledby={ariaLabelledby}
			aria-orientation={hasKeys.value && orientation === "vertical" ? "vertical" : undefined}
			data-orientation={orientation}
		>
			{slots.default?.()}
		</div>
	);
}
