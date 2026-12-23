import { defineEmits, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IDialogBase from "../../dialog/headless/IDialogBase.uf.tsx";
import type { DrawerBaseProps, DrawerCloseReason } from "../types.ts";

// A Dialog with a side. `IDialogBase` does all of the behavior: opening, focus, `Escape`, the backdrop
// and what's on top. This adds `data-side`, for the CSS that puts it at an edge, and passes the rest on.
export default function IDrawerBase({
	id,
	title,
	description,
	open = false,
	side = "end",
	size = "md",
	closeLabel = "Close",
}: DrawerBaseProps) {
	const emit = defineEmits<{
		close: [reason: "escape" | "close-button" | "backdrop" | "action" | "closed", value: string];
	}>();
	// `close` is the close button, so a styled drawer can give it a look.
	const slots = defineSlots<{ default?(): Element; actions?(): Element; close?(): Element }>();

	function close(reason: DrawerCloseReason, value: string) {
		emit("close", reason, value);
	}

	return (
		<IDialogBase
			id={id}
			title={title}
			description={description}
			open={open}
			size={size}
			closeLabel={closeLabel}
			data-side={side}
			onClose={close}
		>
			{{ default: slots.default, actions: slots.actions, close: slots.close }}
		</IDialogBase>
	);
}
