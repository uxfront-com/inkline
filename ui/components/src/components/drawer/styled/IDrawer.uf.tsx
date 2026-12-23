import { defineEmits, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { drawerRecipe } from "virtual:styleframe";

import IButton from "../../button/styled/IButton.uf.tsx";
import IDrawerBase from "../headless/IDrawerBase.uf.tsx";
import type { DrawerCloseReason, DrawerProps } from "../types.ts";

/**
 * The styled Drawer: the headless drawer with the theme's drawer recipe, and a ghost `IButton` to
 * close it. It's a Dialog at an edge of the screen, for a task or a set of filters, and slides in
 * from `side`. Set `open` to open it, and to `false` when `close` fires, which says why it asks. Its
 * content goes in the default slot, and the Buttons at its end in `actions`.
 */
export default function IDrawer({
	id,
	title,
	description,
	open = false,
	side = "end",
	size = "md",
	closeLabel = "Close",
	color = "neutral",
	variant = "solid",
}: DrawerProps) {
	const emit = defineEmits<{
		close: [reason: "escape" | "close-button" | "backdrop" | "action" | "closed", value: string];
	}>();
	const slots = defineSlots<{ default?(): Element; actions?(): Element }>();

	function close(reason: DrawerCloseReason, value: string) {
		emit("close", reason, value);
	}

	return (
		<IDrawerBase
			class={drawerRecipe({ color, variant, size, side })}
			id={id}
			title={title}
			description={description}
			open={open}
			side={side}
			size={size}
			closeLabel={closeLabel}
			onClose={close}
		>
			{{
				default: slots.default,
				actions: slots.actions,
				close: () => (
					<IButton
						data-slot="close"
						label={closeLabel}
						variant="ghost"
						size="sm"
						iconOnly={true}
						onClick={() => emit("close", "close-button", "")}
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
									stroke-linejoin="round"
								>
									<path d="M18 6 6 18" />
									<path d="m6 6 12 12" />
								</svg>
							),
						}}
					</IButton>
				),
			}}
		</IDrawerBase>
	);
}
