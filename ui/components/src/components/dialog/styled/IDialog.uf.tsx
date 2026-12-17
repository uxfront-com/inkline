import { defineEmits, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { dialogRecipe } from "virtual:styleframe";

import IButton from "../../button/styled/IButton.uf.tsx";
import IDialogBase from "../headless/IDialogBase.uf.tsx";
import type { DialogCloseReason, DialogProps } from "../types.ts";

/**
 * The styled Dialog: the headless dialog with the theme's dialog recipe, and a ghost `IButton` to
 * close it. It takes people's full attention and keeps focus inside until they're done. Set `open` to
 * open it, and to `false` when `close` fires, which says why it asks. Its content goes in the default
 * slot, and the Buttons that answer it in `actions`.
 */
export default function IDialog({
	id,
	title,
	description,
	open = false,
	role = "dialog",
	size = "md",
	closeLabel = "Close",
	color = "neutral",
	variant = "solid",
}: DialogProps) {
	const emit = defineEmits<{
		close: [reason: "escape" | "close-button" | "backdrop" | "action" | "closed", value: string];
	}>();
	const slots = defineSlots<{ default?(): Element; actions?(): Element }>();

	function close(reason: DialogCloseReason, value: string) {
		emit("close", reason, value);
	}

	return (
		<IDialogBase
			class={dialogRecipe({ color, variant, size })}
			id={id}
			title={title}
			description={description}
			open={open}
			role={role}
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
		</IDialogBase>
	);
}
