import "virtual:styleframe.css";
import ITagGroup from "../styled/ITagGroup.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
const labels = [
	{ value: "bug", label: "Bug" },
	{ value: "docs", label: "Docs" },
	{ value: "accessibility", label: "Accessibility" },
	{ value: "good-first-issue", label: "Good first issue" },
	{ value: "help-wanted", label: "Help wanted" },
];

/**
 * The five sizes, each a group of removable labels in a narrow column, so they wrap onto a second
 * row and show the space between rows. Removing only counts here, so the tags stay to compare.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupSizes() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(13rem,1fr))] _gap:md _width:[100%] _max-width:[44rem] _margin-inline:[auto]">
			{sizes.map((size) => (
				<figure
					key={size}
					class="_display:flex _flex-direction:column _gap:2xs _max-width:[15rem] _margin:[0]"
				>
					<ITagGroup size={size} label={`Labels, size ${size}`} tags={labels} removable={true} />
					<figcaption class="_font-size:xs _color:text-weak">
						<code>{size}</code>
					</figcaption>
				</figure>
			))}
		</div>
	);
}
