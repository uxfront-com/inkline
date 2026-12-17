// A harness parent. Each `scenario` renders a button that opens a dialog, and the dialog:
//
// - `default`: a form with two fields, Cancel and Save changes. Save changes starts loading.
// - `alert`: a confirmation, as an alert dialog, with no body.
// - `bare`: a title and nothing else.
// - `form`: a `<form method="dialog">` whose buttons answer it.
// - `nested`: a dialog whose button opens a second one.
// - `marked`: a form whose second field is marked with `data-autofocus`.
//
// It emits `close` with what the dialog says, and closes the dialog unless `refuses` is set. With
// `gone`, the dialog isn't in the page.
import { defineEmits, ref } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import type { DialogProps } from "../../../src/components/dialog/types.ts";

export interface DialogCaseProps extends Partial<Pick<DialogProps, "size" | "color" | "variant">> {
	scenario?: "default" | "alert" | "bare" | "form" | "nested" | "marked";
	title?: string;
	description?: string;
	/** Opens the dialog from the start. */
	opened?: boolean;
	/** Leaves the dialog open, whatever it asks. */
	refuses?: boolean;
	/** Takes the dialog out of the page. */
	gone?: boolean;
}

export default function DialogCase({
	scenario = "default",
	title = "Edit profile",
	description = "Your name and email address, as other people see them.",
	size,
	color,
	variant,
	opened = false,
	refuses = false,
	gone = false,
}: DialogCaseProps) {
	const emit = defineEmits<{ close: [dialog: string, reason: string, value: string] }>();
	const open = ref(opened);
	const second = ref(false);
	const saving = ref(false);

	function closed(reason: string, value: string) {
		emit("close", "first", reason, value);
		if (!refuses) {
			open.value = false;
		}
	}

	function closedSecond(reason: string, value: string) {
		emit("close", "second", reason, value);
		second.value = false;
	}

	return (
		<div>
			<IButton
				id="opener"
				label="Open"
				onClick={() => {
					open.value = true;
				}}
			/>
			<a href="#behind">Behind</a>
			{!gone && scenario === "default" ? (
				<IDialog
					id="profile"
					title={title}
					description={description}
					size={size}
					color={color}
					variant={variant}
					open={open.value}
					onClose={closed}
					class="wide"
					data-testid="profile-dialog"
				>
					{{
						default: () => (
							<>
								<label for="name">Full name</label>
								<input id="name" />
								<label for="email">Email address</label>
								<input id="email" />
							</>
						),
						actions: () => (
							<>
								<IButton
									variant="outline"
									label="Cancel"
									onClick={() => {
										open.value = false;
									}}
								/>
								<IButton
									id="save"
									color="primary"
									label="Save changes"
									loading={saving.value}
									loadingLabel="Saving"
									onClick={() => {
										saving.value = true;
									}}
								/>
							</>
						),
					}}
				</IDialog>
			) : null}
			{!gone && scenario === "alert" ? (
				<IDialog
					id="delete"
					role="alertdialog"
					size="sm"
					title="Delete project?"
					description="You can't undo it."
					open={open.value}
					onClose={closed}
				>
					{{
						actions: () => (
							<>
								<IButton
									variant="outline"
									label="Keep project"
									onClick={() => {
										open.value = false;
									}}
								/>
								<IButton color="error" label="Delete project" />
							</>
						),
					}}
				</IDialog>
			) : null}
			{!gone && scenario === "bare" ? (
				<IDialog id="bare" title={title} closeLabel="Dismiss" open={open.value} onClose={closed} />
			) : null}
			{!gone && scenario === "form" ? (
				<IDialog id="answer" title="Keep your changes?" open={open.value} onClose={closed}>
					{{
						actions: () => (
							<form method="dialog" aria-label="Answer">
								<button type="submit" value="discard">
									Discard
								</button>
								<button type="submit" value="keep">
									Keep
								</button>
							</form>
						),
					}}
				</IDialog>
			) : null}
			{!gone && scenario === "nested" ? (
				<>
					<IDialog id="first" title="Edit profile" open={open.value} onClose={closed}>
						{{
							actions: () => (
								<IButton
									id="discard"
									label="Discard"
									onClick={() => {
										second.value = true;
									}}
								/>
							),
						}}
					</IDialog>
					<IDialog id="second" title="Discard changes?" open={second.value} onClose={closedSecond}>
						{{ actions: () => <IButton id="sure" label="Yes, discard" /> }}
					</IDialog>
				</>
			) : null}
			{!gone && scenario === "marked" ? (
				<IDialog id="marked" title="Edit profile" open={open.value} onClose={closed}>
					<label for="name">Full name</label>
					<input id="name" />
					<label for="email">Email address</label>
					<input id="email" data-autofocus="" />
				</IDialog>
			) : null}
		</div>
	);
}
