import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITreeView from "../styled/ITreeView.uf.tsx";

const german = [
	{
		id: "insurance",
		label: "Versicherungsunterlagen",
		children: [
			{ id: "liability", label: "Haftpflichtversicherungsbescheinigung 2026" },
			{ id: "household", label: "Hausratversicherung" },
		],
	},
	{ id: "tax", label: "Steuererklärung", children: [] },
];
const arabic = [
	{
		id: "documents",
		label: "المستندات",
		children: [
			{ id: "contract", label: "العقد" },
			{ id: "invoice", label: "الفاتورة" },
		],
	},
	{ id: "photos", label: "الصور", children: [] },
];

/**
 * Long German names that wrap, and Arabic, a right-to-left language, which mirrors the indent, the
 * chevrons and the arrow keys.
 *
 * @category Components/Data Display/Tree View
 */
export default function TreeViewLanguages() {
	const openGerman = ref(["insurance"]);
	const openArabic = ref(["documents"]);

	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(12rem,100%),1fr))] _align-items:start _gap:lg _width:[100%] _max-width:[32rem] _margin-inline:[auto]">
			<ITreeView
				lang="de"
				label="Dateien"
				items={german}
				labels={{ empty: "Keine Dateien" }}
				v-model:expanded={openGerman.value}
			/>
			<ITreeView
				dir="rtl"
				lang="ar"
				label="الملفات"
				items={arabic}
				labels={{ empty: "لا توجد ملفات" }}
				v-model:expanded={openArabic.value}
			/>
		</div>
	);
}
