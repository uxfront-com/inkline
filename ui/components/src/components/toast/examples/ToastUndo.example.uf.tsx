import { ref } from "@uxfront/unframework";

import IButton from "../../button/styled/IButton.uf.tsx";

import "virtual:styleframe.css";
import IToaster from "../styled/IToaster.uf.tsx";
import { toast } from "../toast";

// The state changes inside `onAction` itself, since a call to a function of the example's there
// doesn't compile.
/**
 * Archiving a message offers Undo in a toast, which stays until people close it, while the Archived
 * list can restore it long after the toast has gone.
 *
 * @category Components/Feedback/Toast
 */
export default function ToastUndo() {
	const inbox = ref(["Weekly report", "Design review", "Invoice #1042"]);
	const archived = ref<Array<string>>([]);

	function restore(message: string) {
		archived.value = archived.value.filter((item) => item !== message);
		inbox.value = [...inbox.value, message];
	}

	function archive(message: string) {
		inbox.value = inbox.value.filter((item) => item !== message);
		archived.value = [...archived.value, message];
		toast(`"${message}" archived`, {
			action: {
				label: "Undo",
				onAction: () => {
					archived.value = archived.value.filter((item) => item !== message);
					inbox.value = [...inbox.value, message];
				},
			},
		});
	}

	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(14rem,1fr))] _gap:md _min-height:[16rem] _font-size:sm">
			<section aria-labelledby="undo-inbox">
				<h3
					id="undo-inbox"
					class="_margin:[0] _margin-bottom:xs _font-size:sm _font-weight:semibold"
				>
					Inbox
				</h3>
				<ul class="_display:flex _flex-direction:column _gap:xs _margin:[0] _padding:[0] _list-style:none">
					{inbox.value.map((message) => (
						<li
							key={message}
							class="_display:flex _justify-content:space-between _align-items:center _gap:xs"
						>
							{message}
							<IButton
								size="sm"
								variant="outline"
								label="Archive"
								onClick={() => archive(message)}
							/>
						</li>
					))}
				</ul>
			</section>
			<section aria-labelledby="undo-archived">
				<h3
					id="undo-archived"
					class="_margin:[0] _margin-bottom:xs _font-size:sm _font-weight:semibold"
				>
					Archived
				</h3>
				<ul class="_display:flex _flex-direction:column _gap:xs _margin:[0] _padding:[0] _list-style:none">
					{archived.value.map((message) => (
						<li
							key={message}
							class="_display:flex _justify-content:space-between _align-items:center _gap:xs"
						>
							{message}
							<IButton size="sm" variant="ghost" label="Restore" onClick={() => restore(message)} />
						</li>
					))}
				</ul>
			</section>
			<IToaster />
		</div>
	);
}
