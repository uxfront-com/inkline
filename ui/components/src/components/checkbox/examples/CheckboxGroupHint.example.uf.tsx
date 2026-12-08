import "virtual:styleframe.css";
import ICheckboxGroup from "../styled/ICheckboxGroup.uf.tsx";

/**
 * A group named by its legend and described by its hint, which sits after the options and is
 * linked to the `<fieldset>` through `ariaDescribedby`.
 *
 * @title Hint
 * @category Components/Forms/Checkbox Group
 */
export default function CheckboxGroupHint() {
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]">
			<ICheckboxGroup
				name="emails"
				legend="Which emails would you like?"
				ariaDescribedby="hint-emails-hint"
				options={[
					{ value: "news", label: "Product news" },
					{ value: "tips", label: "Tips and guides" },
					{ value: "events", label: "Events near you" },
				]}
			/>
			<p id="hint-emails-hint" class="_margin:0 _font-size:sm _color:text-weak">
				Pick as many as you like. You can stop them at any time.
			</p>
		</div>
	);
}
