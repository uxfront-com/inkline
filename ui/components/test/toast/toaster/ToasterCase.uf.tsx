// A harness parent: the styled Toaster in a page with dialogs around it.
//
// - An Open button opens the `IDialog` `edit`, whose Copy link button raises a toast and whose
//   Discard button opens a second `IDialog`, `discard`, on top of it.
// - Two native `<dialog>`s, `native` and `plain`, for a test to open with `showModal()` or `show()`.
//   They're here, inside the component under test, since Qwik throws `Q24` when the stack moves
//   into a dialog outside its container.
//
// With `native` set to `false` the native dialog leaves the page, and with `toaster` set to `false`
// the Toaster does.
import { ref } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import IToaster from "../../../src/components/toast/styled/IToaster.uf.tsx";
import { toast } from "../../../src/components/toast/toast";
import type { ToasterProps } from "../../../src/components/toast/types.ts";

export interface ToasterCaseProps extends ToasterProps {
	/** Renders the native dialog. */
	native?: boolean;
	/** Renders the Toaster. */
	toaster?: boolean;
}

export default function ToasterCase({
	label,
	closeLabel,
	native = true,
	toaster = true,
}: ToasterCaseProps) {
	const edit = ref(false);
	const discard = ref(false);

	return (
		<div>
			<IButton
				id="open"
				label="Open"
				onClick={() => {
					edit.value = true;
				}}
			/>
			<IDialog
				id="edit"
				title="Edit profile"
				open={edit.value}
				onClose={() => {
					edit.value = false;
				}}
			>
				{{
					actions: () => (
						<>
							<IButton
								id="copy"
								variant="outline"
								label="Copy link"
								onClick={() => toast("Link copied", { type: "success" })}
							/>
							<IButton
								id="discard-open"
								label="Discard"
								onClick={() => {
									discard.value = true;
								}}
							/>
						</>
					),
				}}
			</IDialog>
			<IDialog
				id="discard"
				title="Discard changes?"
				open={discard.value}
				onClose={() => {
					discard.value = false;
				}}
			>
				{{ actions: () => <IButton id="sure" label="Yes, discard" /> }}
			</IDialog>
			{native ? (
				<dialog id="native" aria-label="Native">
					<button type="button">Native</button>
				</dialog>
			) : null}
			<dialog id="plain" aria-label="Plain">
				<button type="button">Plain</button>
			</dialog>
			{toaster ? <IToaster label={label} closeLabel={closeLabel} /> : null}
		</div>
	);
}
