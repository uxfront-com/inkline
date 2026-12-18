import { nextTick, onMounted, onUnmounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../../announcer/announcer";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITag from "../styled/ITag.uf.tsx";

const ALL = ["Open", "Bug", "Assigned to me"];

/**
 * A filter's tags, which the example removes when their buttons are pressed. The Tag only fires
 * `remove`, so the example moves focus, to the next tag's remove button, or the previous one, or
 * Reset, and says what went through the page's live region.
 *
 * @category Components/Data Display/Tag
 */
export default function TagRemove() {
	const filters = ref([...ALL]);
	const box = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = box.value;
		if (!el) return;
		element = el;
		prepareAnnouncer(el);
	});

	onUnmounted(() => {
		if (element) releaseAnnouncer(element);
	});

	async function drop(filter: string) {
		const index = filters.value.indexOf(filter);
		filters.value = filters.value.filter((candidate) => candidate !== filter);
		await nextTick();
		const el = box.value;
		if (!el) return;
		const buttons = el.querySelectorAll<HTMLElement>('ul [data-slot="remove"]');
		const reset = [...el.querySelectorAll("button")].find((button) => !button.closest("ul"));
		(buttons[index] ?? buttons[index - 1] ?? reset)?.focus();
		announce(el, `${filter} removed`);
	}

	function restore() {
		filters.value = [...ALL];
	}

	return (
		<div
			ref={box}
			class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs"
		>
			<ul
				aria-label="Filters"
				class="_display:flex _flex-wrap:wrap _align-items:center _gap:xs _margin:[0] _padding:[0] _list-style-type:none"
			>
				{filters.value.map((filter) => (
					<li key={filter}>
						<ITag label={filter} removable={true} onRemove={() => drop(filter)} />
					</li>
				))}
			</ul>
			<IButton size="sm" variant="ghost" label="Reset" onClick={() => restore()} />
		</div>
	);
}
