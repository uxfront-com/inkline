import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

// Every option starts checked, not some: the mixed state is a DOM property only client code sets,
// so Astro can't show it. Unchecking an option shows it.
/**
 * An "All emails" box over three options, all checked. It's checked when every option is, mixed when
 * only some are, and checks or clears them all. The text below counts what's checked.
 *
 * @title Select all
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupSelectAll() {
	const emails = [
		{ value: "news", label: "Product news" },
		{ value: "tips", label: "Tips and guides" },
		{ value: "events", label: "Events near you" },
	];
	const picked = ref(["news", "tips", "events"]);
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]">
			<ICheckboxGroup
				name="emails"
				legend="Which emails would you like?"
				selectAll="All emails"
				options={emails}
				v-model:value={picked.value}
			/>
			<p class="_margin:0 _font-size:sm _color:text-weak">
				You'll get {picked.value.length} of {emails.length}
			</p>
		</div>
	);
}
