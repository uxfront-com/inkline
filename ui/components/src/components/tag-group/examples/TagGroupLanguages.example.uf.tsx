import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ITagGroup from "../styled/ITagGroup.uf.tsx";
import type { TagGroupItem } from "../types.ts";

/**
 * A removable group in a right-to-left language, which wraps from the start edge and mirrors
 * itself. Its name, its remove buttons' names, what it announces and what it says when it's empty
 * are all in Arabic.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupLanguages() {
	const labels = ref([
		{ value: "bug", label: "خطأ" },
		{ value: "feature", label: "ميزة" },
		{ value: "docs", label: "توثيق" },
	]);

	return (
		<div dir="rtl" lang="ar" class="_display:flex _justify-content:center">
			<ITagGroup
				label="التصنيفات"
				tags={labels.value}
				removable={true}
				removeLabel="إزالة {label}"
				removedLabel="تمت إزالة {label}"
				emptyLabel="لا توجد تصنيفات"
				onRemove={(tag: TagGroupItem) => {
					labels.value = labels.value.filter((other) => other.value !== tag.value);
				}}
			/>
		</div>
	);
}
