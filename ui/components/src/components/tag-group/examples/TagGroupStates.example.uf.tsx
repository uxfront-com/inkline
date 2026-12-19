import "virtual:styleframe.css";
import ITagGroup from "../styled/ITagGroup.uf.tsx";

const labels = [
	{ value: "bug", label: "Bug" },
	{ value: "docs", label: "Docs" },
];
const links = [
	{ value: "bug", label: "Bug", href: "#labels-bug" },
	{ value: "docs", label: "Docs", href: "#labels-docs" },
];

/**
 * A removable group, a group of links, a disabled one, a read-only one and an empty one. Disabled
 * drops the remove buttons and turns the links off, and read-only keeps the links.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupStates() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(10rem,1fr))] _gap:md _width:[100%] _max-width:[36rem] _margin-inline:[auto]">
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITagGroup label="Removable labels" tags={labels} removable={true} />
				<figcaption class="_font-size:xs _color:text-weak">Removable</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITagGroup label="Linked labels" tags={links} />
				<figcaption class="_font-size:xs _color:text-weak">Links</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITagGroup label="Disabled labels" tags={links} removable={true} disabled={true} />
				<figcaption class="_font-size:xs _color:text-weak">Disabled</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITagGroup label="Read-only labels" tags={links} removable={true} readonly={true} />
				<figcaption class="_font-size:xs _color:text-weak">Read-only</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITagGroup label="Empty labels" tags={[]} emptyLabel="No labels" />
				<figcaption class="_font-size:xs _color:text-weak">Empty</figcaption>
			</figure>
		</div>
	);
}
