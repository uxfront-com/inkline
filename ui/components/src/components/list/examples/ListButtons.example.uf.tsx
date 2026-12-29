import { computed, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IList from "../styled/IList.uf.tsx";

const MESSAGES = [
	{
		id: "budget",
		label: "Ada Lovelace",
		description: "The budget for the engine",
		meta: "9:41",
		body: "The numbers are in. We can build the mill this year, and the store next year.",
	},
	{
		id: "review",
		label: "Alan Turing",
		description: "Your review",
		meta: "8:15",
		body: "Thanks for the notes. I rewrote the second proof, and it's half as long now.",
	},
	{
		id: "compiler",
		label: "Grace Hopper",
		description: "The compiler works",
		meta: "Sunday",
		body: "It ran the whole payroll last night, with no errors. Come and see it.",
	},
];

/**
 * Messages beside the one that's open. Each row opens something on the same page, so its label is a
 * `<button>` of the page's own, stretched over the row like a link. Focus stays on it, ready for the
 * next message.
 *
 * @category Components/Data Display/List
 */
export default function ListButtons() {
	const open = ref("budget");
	function show(id: string) {
		open.value = id;
	}
	const message = computed(() => MESSAGES.find(({ id }) => id === open.value));

	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(16rem,100%),1fr))] _gap:md _width:[100%]">
			<IList items={MESSAGES} label="Messages" current={open.value}>
				{{
					labelContent: ({ item }) => (
						<button
							type="button"
							aria-current={item.id === open.value ? "true" : undefined}
							onClick={() => show(item.id)}
						>
							{item.label}
						</button>
					),
				}}
			</IList>
			<section
				aria-label="Open message"
				class="_box-sizing:[border-box] _padding:md _border-width:[1px] _border-style:solid _border-color:text-weak _border-radius:md _font-size:sm"
			>
				<p class="_margin:0 _font-weight:semibold">{message.value?.description}</p>
				<p class="_margin:[0.5rem_0_0]">{message.value?.body}</p>
			</section>
		</div>
	);
}
