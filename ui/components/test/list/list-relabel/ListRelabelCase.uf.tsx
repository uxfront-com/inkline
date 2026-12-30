import { ref } from "@uxfront/unframework";

import IList from "../../../src/components/list/styled/IList.uf.tsx";

export default function ListRelabelCase() {
	const items = ref([
		{ id: "link", label: "Ada", href: "#ada" },
		{ id: "plain", label: "Bob" },
	]);
	function rename() {
		items.value = items.value.map((item) => ({ ...item, label: `${item.label} renamed` }));
	}
	return (
		<div>
			<IList items={items.value} label="People" />
			<button type="button" onClick={rename}>
				Rename
			</button>
		</div>
	);
}
