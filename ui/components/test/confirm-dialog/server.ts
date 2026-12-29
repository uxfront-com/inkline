// Asks where there's no `document`, as on a server. It runs in a worker, which has none either.
import { confirmDialog, firstQuestion } from "../../src/components/confirm-dialog/confirm";

/** What came of asking. */
export interface Asked {
	documentType: string;
	answer: boolean;
	ran: number;
	left: boolean;
}

let ran = 0;
const answer = await confirmDialog({
	title: "Delete Atlas?",
	confirmLabel: "Delete project",
	onConfirm: () => {
		ran += 1;
	},
});
const asked: Asked = {
	documentType: typeof document,
	answer,
	ran,
	left: firstQuestion() !== undefined,
};
postMessage(asked);
