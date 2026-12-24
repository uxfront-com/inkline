import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

// Join a control and a button into one unit by putting them in a field group, the
// supported replacement for the Input's removed prepend/append addons.
/** @category Components/Forms/Field Group */
export default function FieldGroupHorizontal() {
	return (
		<div>
			<IFieldGroup orientation="horizontal">
				<IInput name="search" type="text" placeholder="Search" ariaLabel="Search" />
				<IButton label="Search" color="primary" />
			</IFieldGroup>
		</div>
	);
}
