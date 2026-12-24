import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

const orientations = ["horizontal", "vertical"] as const;

/**
 * The same controls in a row, the default, and in a column.
 *
 * @category Components/Forms/Field Group
 */
export default function FieldGroupOrientation() {
	const amount = ref("100");
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:[flex-start] _justify-content:center _gap:lg">
			{orientations.map((orientation) => (
				<IFieldGroup key={orientation} orientation={orientation} label="Convert euros to dollars">
					<IInput ariaLabel="Amount in euros" inputmode="decimal" v-model:value={amount.value} />
					<IButton label="Convert" color="primary" />
				</IFieldGroup>
			))}
		</div>
	);
}
