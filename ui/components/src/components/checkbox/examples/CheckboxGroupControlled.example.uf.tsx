import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

/**
 * A group bound to state, which the text below it follows, beside one that keeps its own value and
 * leaves it to its form.
 *
 * @title Controlled
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupControlled() {
	const picked = ref(["news"]);
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _gap:lg">
			<div class="_display:flex _flex-direction:column _gap:sm">
				<ICheckboxGroup
					name="emails"
					legend="Which emails would you like?"
					options={[
						{ value: "news", label: "Product news" },
						{ value: "tips", label: "Tips and guides" },
						{ value: "events", label: "Events near you" },
					]}
					v-model:value={picked.value}
				/>
				<p class="_margin:0 _font-size:sm _color:text-weak">
					You picked: {picked.value.join(", ") || "nothing yet"}
				</p>
			</div>
			<ICheckboxGroup
				name="contact"
				legend="How can we reach you?"
				options={[
					{ value: "email", label: "Email" },
					{ value: "phone", label: "Phone" },
				]}
			/>
		</div>
	);
}
