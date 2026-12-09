import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

/**
 * A column of options, the default, beside a row of short ones, which wraps onto the next line
 * rather than overflowing.
 *
 * @title Orientation
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupOrientation() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _gap:lg">
			<ICheckboxGroup
				name="orientation-emails"
				legend="Which emails would you like?"
				options={[
					{ value: "news", label: "Product news" },
					{ value: "tips", label: "Tips and guides" },
					{ value: "events", label: "Events near you" },
				]}
			/>
			<ICheckboxGroup
				orientation="horizontal"
				name="orientation-contact"
				legend="How can we reach you?"
				options={[
					{ value: "email", label: "Email" },
					{ value: "phone", label: "Phone" },
					{ value: "post", label: "Post" },
				]}
			/>
		</div>
	);
}
