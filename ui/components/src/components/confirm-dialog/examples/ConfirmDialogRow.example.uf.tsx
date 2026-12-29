import { ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import { confirmDialog } from "../confirm";
import IConfirmDialog from "../styled/IConfirmDialog.uf.tsx";

const ALL_FILES = ["brief.pdf", "budget.xlsx", "logo.svg"];

// The frame around an embed is as tall as its content, and the question opens inside it, so the example
// has a height of its own.
/**
 * Deleting a row takes away the button that asked. Focus goes to the row that takes its place, or to the
 * list once it's empty.
 *
 * @category Components/Overlays/Confirm Dialog
 */
export default function ConfirmDialogRow() {
	const files = ref([...ALL_FILES]);
	const list = useTemplateRef<HTMLUListElement>();

	function remove(file: string) {
		const index = files.value.indexOf(file);
		void confirmDialog({
			title: `Delete ${file}?`,
			description: "Nobody can open it after that, and you can't undo it.",
			confirmLabel: "Delete file",
			cancelLabel: "Keep file",
			destructive: true,
			onConfirm: () => {
				files.value = files.value.filter((name) => name !== file);
			},
			// The row that takes its place, or the last one.
			returnFocus: () => {
				const buttons = list.value?.querySelectorAll("button");
				return buttons?.[Math.min(index, buttons.length - 1)];
			},
		});
	}

	return (
		<div class="_display:flex _flex-direction:column _justify-content:center _align-items:center _gap:md _min-height:[26rem]">
			<ul
				ref={list}
				role="list"
				aria-label="Files"
				class="_width:full _max-width:[20rem] _margin:0 _padding:[0] _list-style-type:none"
			>
				{files.value.map((file) => (
					<li
						key={file}
						class="_display:flex _align-items:center _justify-content:space-between _gap:md _padding-y:xs _font-size:sm"
					>
						<span>{file}</span>
						<IButton
							size="sm"
							color="error"
							variant="ghost"
							label="Delete"
							ariaLabel={`Delete ${file}`}
							onClick={() => remove(file)}
						/>
					</li>
				))}
			</ul>
			{files.value.length === 0 ? (
				<IButton
					size="sm"
					variant="outline"
					label="Bring the files back"
					onClick={() => {
						files.value = [...ALL_FILES];
					}}
				/>
			) : null}
			<IConfirmDialog />
		</div>
	);
}
