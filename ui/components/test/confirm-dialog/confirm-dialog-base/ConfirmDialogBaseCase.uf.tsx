// A harness parent: the headless Confirm Dialog with a class, an attribute and a `mouseenter` listener of
// its own, which it emits as `hover`. With `dressed`, each part has a class.
import { defineEmits } from "@uxfront/unframework";

import IConfirmDialogBase from "../../../src/components/confirm-dialog/headless/IConfirmDialogBase.uf.tsx";

export interface ConfirmDialogBaseCaseProps {
	dressed?: boolean;
}

export default function ConfirmDialogBaseCase({ dressed = false }: ConfirmDialogBaseCaseProps) {
	const emit = defineEmits<{ hover: [] }>();

	return (
		<IConfirmDialogBase
			class="mine"
			data-testid="question"
			classes={
				dressed
					? {
							dialog: "my-dialog",
							cancel: "my-cancel",
							confirm: "my-confirm",
							destructive: "my-destructive",
							spinner: "my-spinner",
							error: "my-error",
						}
					: undefined
			}
			onMouseenter={() => emit("hover")}
		/>
	);
}
