import { defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import {
	popoverArrowRecipe,
	popoverBodyRecipe,
	popoverHeaderRecipe,
	popoverRecipe,
} from "virtual:styleframe";

import IButton from "../../button/styled/IButton.uf.tsx";
import IPopoverBase from "../headless/IPopoverBase.uf.tsx";
import type { PopoverCloseReason, PopoverProps } from "../types.ts";

/**
 * The styled Popover: the headless popover with the theme's recipes on each part, and an `IButton` that
 * closes it. Render it right after its trigger, a Button whose `popovertarget` is the popover's `id`.
 */
export default function IPopover({
	id,
	title,
	placement = "bottom",
	arrow,
	closeLabel = "Close",
	color = "neutral",
	variant = "solid",
	size = "md",
}: PopoverProps) {
	const emit = defineEmits<{
		close: [reason: "escape" | "outside" | "close-button" | "trigger" | "closed"];
	}>();
	const open = defineModel<boolean>("open", { default: false });
	const slots = defineSlots<{ default?(): Element }>();

	return (
		<IPopoverBase
			class={popoverRecipe({ color, variant, size, placement })}
			id={id}
			title={title}
			placement={placement}
			arrow={arrow}
			v-model:open={open.value}
			onClose={(reason: PopoverCloseReason) => emit("close", reason)}
		>
			{{
				header: () => (
					<div class={popoverHeaderRecipe({ color, variant, size })} data-slot="header">
						<p id={`${id}-title`} data-slot="title">
							{title}
						</p>
						{/* A `light` button is light text, for a dark panel, and a `dark` one the reverse. */}
						<IButton
							data-slot="close"
							label={closeLabel}
							iconOnly={true}
							color={color === "dark" ? "light" : color === "light" ? "dark" : "neutral"}
							variant="ghost"
							size="xs"
							popovertarget={id}
							popovertargetaction="hide"
						>
							{{
								leading: () => (
									<svg
										viewBox="0 0 24 24"
										width="1em"
										height="1em"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
									>
										<path d="M18 6 6 18M6 6l12 12" />
									</svg>
								),
							}}
						</IButton>
					</div>
				),
				body: () => (
					<div class={popoverBodyRecipe({ color, variant, size })} data-slot="body">
						{slots.default?.()}
					</div>
				),
				pointer: () => (
					<span
						class={popoverArrowRecipe({ color, variant, placement })}
						data-slot="arrow"
						aria-hidden="true"
					/>
				),
			}}
		</IPopoverBase>
	);
}
