import {
	defineEmits,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import {
	CLOSE_REQUEST,
	closeDialog,
	closeRequest,
	connectDialog,
	disconnectDialog,
	openDialog,
} from "../modal";
import type { DialogBaseProps } from "../types.ts";

// A native `<dialog>` with its parts in a fixed order: a header with the title, the close button and
// the description, then the body and the actions. It's in the page whether it's open or not, so a form
// inside keeps what people typed, and opening it changes attributes, never elements.
//
// `open` is the owner's. The dialog never closes itself: it asks with `close`, which says why, and
// closes once `open` is `false`. When the browser closes it anyway, `close` says `closed`, so `open`
// can follow. `modal.ts` does all of it: it opens the dialog, moves focus in and back out, and listens
// for what asks to close it.
//
// It's never open in the server's markup, since the `open` attribute alone would open it without
// covering the page. It opens once it has mounted. On Astro, which runs no client code, it renders
// closed, and a script of the page's own opens it.
//
// In development, it warns once it's mounted when it has no title.
export default function IDialogBase({
	id,
	title,
	description,
	open = false,
	role = "dialog",
	size = "md",
	closeLabel = "Close",
}: DialogBaseProps) {
	// The payload is written out here, since Unframework refuses an imported type in it.
	const emit = defineEmits<{
		close: [reason: "escape" | "close-button" | "backdrop" | "action" | "closed", value: string];
	}>();
	// `close` is the close button, so a styled dialog can give it a look.
	const slots = defineSlots<{ default?(): Element; actions?(): Element; close?(): Element }>();
	const root = useTemplateRef<HTMLDialogElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLDialogElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		const signal = connectDialog(el);
		el.addEventListener(
			CLOSE_REQUEST,
			(event) => {
				const { reason, value } = closeRequest(event);
				emit("close", reason, value);
			},
			{ signal },
		);
		if (open) openDialog(el);
		if (isDev) {
			if (!title?.trim()) {
				console.warn("[IDialog] has no title: give it one, since it's what names the dialog.", el);
			}
		}
	});

	watch(
		() => open,
		(value) => {
			if (!element) return;
			if (value) openDialog(element);
			else closeDialog(element);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectDialog(element);
	});

	return (
		<dialog
			ref={root}
			id={id}
			role={role === "alertdialog" ? "alertdialog" : undefined}
			aria-labelledby={`${id}-title`}
			aria-describedby={description ? `${id}-description` : undefined}
			data-size={size}
		>
			<div data-slot="header">
				<h2 id={`${id}-title`} data-slot="title">
					{title}
				</h2>
				{role === "dialog"
					? (slots.close?.() ?? (
							<IButtonBase
								data-slot="close"
								label={closeLabel}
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
							</IButtonBase>
						))
					: null}
				{description ? (
					<p id={`${id}-description`} data-slot="description">
						{description}
					</p>
				) : null}
			</div>
			{slots.default ? <div data-slot="body">{slots.default?.()}</div> : null}
			{slots.actions ? <div data-slot="actions">{slots.actions?.()}</div> : null}
		</dialog>
	);
}
