// A page that hands both lists a new object for the same row, with a new label. The row has no `href`
// and the page fills no slot, so the label is a bare text.
import { ref } from "@uxfront/unframework";

import IListBase from "../../../src/components/list/headless/IListBase.uf.tsx";
import IList from "../../../src/components/list/styled/IList.uf.tsx";

export default function ListRelabelCase() {
	const people = ref([{ id: "bob", label: "Bob Stone", description: "Editor" }]);

	function rename() {
		people.value = [{ id: "bob", label: "Robert Stone", description: "Owner" }];
	}

	return (
		<div>
			<IList id="styled" items={people.value} label="Members" />
			<IListBase id="headless" items={people.value} label="Members, unstyled" />
			<button type="button" onClick={rename}>
				Rename
			</button>
		</div>
	);
}
