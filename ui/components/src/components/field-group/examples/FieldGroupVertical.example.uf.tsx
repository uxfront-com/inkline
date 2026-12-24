import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

// A vertical group stacks its controls, and joins them at the seams.
/** @category Components/Forms/Field Group */
export default function FieldGroupVertical() {
	return (
		<div>
			<IFieldGroup orientation="vertical">
				<IButton label="Top" />
				<IButton label="Middle" />
				<IButton label="Bottom" />
			</IFieldGroup>
		</div>
	);
}
