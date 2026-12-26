import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

/**
 * An error, whose border shows on all four sides, and a disabled button in the middle, under the
 * borders of the two beside it.
 *
 * @category Components/Forms/Field Group
 */
export default function FieldGroupStates() {
	const code = ref("SUMMER");
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _justify-content:center _gap:lg">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<IFieldGroup>
					<IInput
						ariaLabel="Discount code"
						ariaDescribedby="discount-error"
						ariaInvalid={true}
						v-model:value={code.value}
					/>
					<IButton label="Apply" color="primary" />
				</IFieldGroup>
				<p id="discount-error" class="_margin:[0] _font-size:sm _color:error">
					That code ended on June 30. Try another one.
				</p>
			</div>
			<IFieldGroup label="Page actions">
				<IButton label="Edit" variant="outline" />
				<IButton label="Publish" variant="outline" disabled={true} />
				<IButton label="Share" variant="outline" />
			</IFieldGroup>
		</div>
	);
}
