// A harness parent: `mount` takes props but no slots, so this fills the group with two controls.
import IFieldGroupBase from "../../../src/components/field-group/headless/IFieldGroupBase.uf.tsx";

export default function FieldGroupBaseCase({ label }: { label?: string }) {
	return (
		<IFieldGroupBase id="search" label={label}>
			<input aria-label="Query" />
			<button type="button">Search</button>
		</IFieldGroupBase>
	);
}
