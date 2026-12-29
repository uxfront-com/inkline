import { computed, defineModel, isDev, onMounted, useTemplateRef } from "@uxfront/unframework";

import type { HamburgerMenuBaseProps } from "../types.ts";

export default function IHamburgerMenuBase({
	label,
	showLabel = false,
	ariaLabel,
	ariaControls,
	disabled = false,
}: HamburgerMenuBaseProps) {
	// The disclosure state, a model, so a parent can bind it.
	const open = defineModel<boolean>("open", { default: false });
	const name = computed(() => label ?? ariaLabel ?? "Menu");
	const root = useTemplateRef<HTMLButtonElement>();

	onMounted(() => {
		if (isDev) {
			const el = root.value;
			const named =
				el?.textContent?.trim() ||
				el?.getAttribute("aria-label")?.trim() ||
				el?.hasAttribute("aria-labelledby");
			if (el && !named) {
				console.warn(
					"[IHamburgerMenu] has no accessible name: give it a label, even when it only shows the bars.",
					el,
				);
			}
		}
	});

	return (
		<button
			ref={root}
			type="button"
			aria-expanded={open.value ? "true" : "false"}
			aria-controls={ariaControls}
			aria-label={showLabel ? undefined : name.value}
			disabled={disabled}
			onClick={() => {
				// Safari doesn't focus a button on a click, and what opens gives focus back to what had it.
				root.value?.focus({ preventScroll: true });
				open.value = !open.value;
			}}
		>
			<span class="hamburger-menu-inner" aria-hidden="true" />
			{/* The visible word is the name, so there's no `aria-label` beside it to differ from it. */}
			{showLabel ? <span data-slot="label">{name.value}</span> : null}
		</button>
	);
}
