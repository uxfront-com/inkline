import "virtual:styleframe.css";
import ITagGroup from "../styled/ITagGroup.uf.tsx";

const topics = [
	{ value: "accessibility", label: "Accessibility", href: "#topics-accessibility" },
	{ value: "design-tokens", label: "Design tokens", href: "#topics-design-tokens" },
	{ value: "forms", label: "Forms", href: "#topics-forms" },
];

/**
 * A post's topics, each a link, in a list named by the visible "Topics" before it, through
 * `ariaLabelledby`.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupLink() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs _font-size:sm">
			<span id="tag-group-topics" class="_color:text-weak">
				Topics
			</span>
			<ITagGroup ariaLabelledby="tag-group-topics" tags={topics} />
		</div>
	);
}
