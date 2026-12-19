import "virtual:styleframe.css";
import "./TagGroupRestyle.css";
import ITagGroup from "../styled/ITagGroup.uf.tsx";

const labels = [
	{ value: "bug", label: "Bug" },
	{ value: "docs", label: "Docs" },
	{ value: "accessibility", label: "Accessibility" },
];

/**
 * The list restyled by a class that sets its gap's token: more space between tags, and between rows.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupRestyleList() {
	return (
		<div class="_width:[100%] _max-width:[14rem] _margin-inline:[auto]">
			<ITagGroup class="restyle-list" label="Labels" tags={labels} removable={true} />
		</div>
	);
}
