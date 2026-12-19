import {
	defineModel,
	defineSlots,
	inject,
	onMounted,
	onUnmounted,
	provide,
	ref,
	useTemplateRef,
} from "@uxfront/unframework";
import type { Element, InjectionKey, Ref } from "@uxfront/unframework";

import { RADIO_CHECK_EVENT } from "../layer";
import type { DropdownMenuRadioGroupProps } from "../types.ts";
import { DropdownMenuIdKey } from "./IDropdownMenuBase.uf.tsx";

/** The value its radio items check against. */
export const DropdownMenuRadioValueKey: InjectionKey<Ref<string>> = Symbol(
	"dropdown-menu.radio-value",
);

// A group of radio items, of which one is checked, like "Sort by": a group named by the heading over
// it, which holds the checked item's value. A radio item tells it it was checked with an event that
// bubbles to it, since a context carries the value and no function. The `heading` slot replaces the
// heading's whole element, as the group's does.
export default function IDropdownMenuRadioGroupBase({ label }: DropdownMenuRadioGroupProps) {
	/** The checked item's value. Without a binding, the group keeps its own. */
	const value = defineModel<string>("value", { default: "" });
	const slots = defineSlots<{
		/** Its radio items. */
		default?(): Element;
		/** The heading, in place of the plain one. */
		heading?(): Element;
	}>();
	provide(DropdownMenuRadioValueKey, value);
	const fallback = ref("");
	const menuId = inject(DropdownMenuIdKey, fallback);
	const root = useTemplateRef<HTMLDivElement>();
	let controller: AbortController | undefined;

	onMounted(() => {
		controller = new AbortController();
		root.value?.addEventListener(
			RADIO_CHECK_EVENT,
			(event) => {
				value.value = (event as CustomEvent<string>).detail;
			},
			{ signal: controller.signal },
		);
	});

	onUnmounted(() => {
		controller?.abort();
	});

	return (
		<div
			ref={root}
			role="group"
			data-slot="group"
			aria-labelledby={
				label ? `${menuId.value}-group-${label.trim().replaceAll(/\s+/g, "-")}` : undefined
			}
		>
			{/* Shown, and the group's name, but hidden from assistive technologies, which would read it
			    twice. */}
			{slots.heading?.() ?? (
				<div
					id={label ? `${menuId.value}-group-${label.trim().replaceAll(/\s+/g, "-")}` : undefined}
					data-slot="group-label"
					aria-hidden="true"
				>
					{label}
				</div>
			)}
			{slots.default?.()}
		</div>
	);
}
