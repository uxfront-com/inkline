import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * One group at each size, from `xs` to `xl`. The group has no size of its own, so its controls share
 * one.
 *
 * @category Components/Forms/Field Group
 */
export default function FieldGroupSizes() {
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:md">
			{sizes.map((size) => (
				<IFieldGroup key={size}>
					<IInput type="search" size={size} ariaLabel="Search" />
					<IButton size={size} label="Search" />
				</IFieldGroup>
			))}
		</div>
	);
}
