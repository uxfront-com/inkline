import {
	defineOptions,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";

import IAlertBase from "../../alert/headless/IAlertBase.uf.tsx";
import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import IDialogBase from "../../dialog/headless/IDialogBase.uf.tsx";
import ISpinnerBase from "../../spinner/headless/ISpinnerBase.uf.tsx";
import {
	connectHost,
	currentView,
	disconnectHost,
	drawnClosed,
	onCloseRequest,
	updateWords,
	VIEW_CHANGE,
} from "../host";
import type { ConfirmDialogBaseProps, ConfirmDialogView } from "../types.ts";

// Shows the questions `confirmDialog()` asks, one at a time, in a Dialog that's in the page from the
// start, closed. `host.ts` says which question shows and what a press answers. On Astro, which runs no
// client code, it stays closed.
//
// The Dialog isn't the root, since a root component's props join this one's: a `title` or an `open` from
// outside, even an `undefined`, would replace the question's. The `<div>` keeps the `class`, and the rest
// puts attributes and listeners on the `<dialog>`. Give the `<div>` `display: contents`, so it takes no
// place in a layout.
//
// The two buttons are drawn here and take their looks through `classes`. In slots of their own, Solid
// drew the yes button again as the action started, and it lost its focus.
export default function IConfirmDialogBase({
	id = "confirm-dialog",
	cancelLabel = "Cancel",
	busyLabel = "Working",
	errorMessage = "That didn't work. Try again.",
	size = "sm",
	classes,
	...rest
}: ConfirmDialogBaseProps) {
	defineOptions({ inheritAttrs: false });
	const open = ref(false);
	// The question that shows, or the last one that did, so its text doesn't change as it closes.
	const question = ref<ConfirmDialogView | undefined>(undefined);
	// Counts what `host.ts` says, since two changes drawn at once can leave `open` as it was.
	const changes = ref(0);
	const cancel = useTemplateRef<HTMLSpanElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLDialogElement | undefined;

	onMounted(() => {
		// Found from inside, since two on a page can share the default `id`, like as a layout changes.
		const el = cancel.value?.closest("dialog");
		if (!el) return;
		element = el;
		const signal = connectHost(el, { cancelLabel, errorMessage });
		el.addEventListener(
			VIEW_CHANGE,
			() => {
				const view = currentView(el);
				if (view) question.value = view;
				open.value = view !== undefined;
				changes.value += 1;
			},
			{ signal },
		);
	});

	watch(
		() => [cancelLabel, errorMessage],
		() => {
			if (element) updateWords(element, { cancelLabel, errorMessage });
		},
		{ flush: "post" },
	);

	watch(
		changes,
		() => {
			if (element && !open.value) drawnClosed(element);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectHost(element);
		element = undefined;
	});

	function closeRequested(reason: string) {
		if (element) onCloseRequest(element, reason);
	}

	return (
		<div>
			{/* Nobody meets "Question" and "Confirm": the closed dialog and its button need a name. */}
			<IDialogBase
				{...rest}
				class={classes?.dialog}
				id={id}
				role="alertdialog"
				size={size}
				open={open.value}
				title={question.value?.title ?? "Question"}
				description={question.value?.description}
				data-destructive={question.value?.destructive ? "" : undefined}
				onClose={(reason: string) => closeRequested(reason)}
			>
				{{
					default: () =>
						// A list, so a second failure is a new alert and is announced too, even when the action
						// fails too fast for the first one to have left.
						(question.value?.errors ?? []).map((failure) => (
							<IAlertBase
								key={failure.id}
								data-slot="error"
								class={classes?.error}
								type="error"
								announce="assertive"
							>
								{failure.text}
							</IAlertBase>
						)),
					actions: () => (
						<>
							<IButtonBase
								data-slot="cancel"
								data-autofocus=""
								class={classes?.cancel}
								variant="outline"
								color="neutral"
								size="md"
							>
								<span ref={cancel}>{question.value?.cancelLabel ?? cancelLabel}</span>
							</IButtonBase>
							<IButtonBase
								data-slot="confirm"
								class={question.value?.destructive ? classes?.destructive : classes?.confirm}
								variant="solid"
								color={question.value?.destructive ? "error" : "primary"}
								size="md"
								label={question.value?.confirmLabel ?? "Confirm"}
								loading={question.value?.busy ?? false}
								loadingLabel={busyLabel}
							>
								{{ spinner: () => <ISpinnerBase data-slot="spinner" class={classes?.spinner} /> }}
							</IButtonBase>
						</>
					),
				}}
			</IDialogBase>
		</div>
	);
}
