import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IBadge from "../../badge/styled/IBadge.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

/**
 * Text before an Input, and a Badge after one. Screen readers don't tie either to the Input, so its
 * name says it too.
 *
 * @category Components/Forms/Field Group
 */
export default function FieldGroupText() {
	const address = ref("example.com");
	const project = ref("Atlas");
	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:lg">
			<IFieldGroup>
				<span data-slot="text">https://</span>
				<IInput
					inputmode="url"
					ariaLabel="Site address, without https://"
					v-model:value={address.value}
				/>
			</IFieldGroup>
			<IFieldGroup>
				<IInput ariaLabel="Project name, in beta" v-model:value={project.value} />
				<IBadge label="Beta" variant="subtle" />
			</IFieldGroup>
		</div>
	);
}
