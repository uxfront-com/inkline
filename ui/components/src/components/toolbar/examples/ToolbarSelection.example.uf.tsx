import { computed, nextTick, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./ToolbarSelection.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckboxGroupItem from "../../checkbox/styled/ICheckboxGroupItem.uf.tsx";
import IToolbar from "../styled/IToolbar.uf.tsx";
import IToolbarSeparator from "../styled/IToolbarSeparator.uf.tsx";

// The status is in the page from the start, and its text comes later, or screen readers miss it. The
// bar's room is there from the start too, so the list doesn't move as the bar comes and goes.
/**
 * A list with checkboxes, and a toolbar that comes right before it with the first one that's checked.
 * The status says so, and focus stays on the checkbox. Move, Archive, Delete and Clear take the bar
 * away, so focus goes to the list, where a key that's still held presses nothing.
 *
 * @requires interactivity
 * @category Components/Actions/Toolbar
 */
export default function ToolbarSelection() {
	const messages = ref(["Invoice for May", "Team lunch on Friday", "Your ticket was answered"]);
	const selected = ref<Array<string>>([]);
	const status = ref("");
	const list = useTemplateRef<HTMLUListElement>();
	const hasSelection = computed(() => selected.value.length > 0);

	function select(message: string, isOn: boolean) {
		const others = selected.value.filter((other) => other !== message);
		const next = isOn ? [...others, message] : others;
		selected.value = next;
		status.value =
			next.length > 0
				? `${next.length} selected. The actions are before the list.`
				: "None selected.";
	}
	async function finish(done: string) {
		const gone = selected.value;
		messages.value = messages.value.filter((message) => !gone.includes(message));
		selected.value = [];
		status.value = `${gone.length} ${done}.`;
		await nextTick();
		list.value?.focus();
	}
	async function clear() {
		selected.value = [];
		status.value = "None selected.";
		await nextTick();
		list.value?.focus();
	}

	return (
		<div class="_display:flex _flex-direction:column _gap:sm _width:full _max-width:[24rem]">
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{status.value}
			</p>
			<div class="_min-height:[2.75rem]">
				{hasSelection.value ? (
					<IToolbar label="Selected messages">
						<IButton size="sm" variant="outline" label="Move" onClick={() => finish("moved")} />
						<IButton
							size="sm"
							variant="outline"
							label="Archive"
							onClick={() => finish("archived")}
						/>
						<IButton
							size="sm"
							variant="outline"
							color="error"
							label="Delete"
							onClick={() => finish("deleted")}
						/>
						<IToolbarSeparator />
						<IButton size="sm" variant="ghost" label="Clear" onClick={() => clear()} />
					</IToolbar>
				) : null}
			</div>
			<ul
				ref={list}
				tabindex="-1"
				aria-label="Messages"
				class="toolbar-selection-list _display:flex _flex-direction:column _gap:sm _margin:0 _padding:[0] _list-style-type:none _border-radius:md"
			>
				{messages.value.map((message) => (
					<li key={message}>
						<ICheckboxGroupItem
							value={message}
							label={message}
							checked={selected.value.includes(message)}
							onCheckedChange={(isOn: boolean) => select(message, isOn)}
						/>
					</li>
				))}
				{messages.value.length === 0 ? (
					<li class="_font-size:sm _color:text-weak">No messages left</li>
				) : null}
			</ul>
		</div>
	);
}
