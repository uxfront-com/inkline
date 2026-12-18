import "virtual:styleframe.css";
import ITag from "../styled/ITag.uf.tsx";

/**
 * A plain tag, a link, a removable tag, and a disabled and a read-only one, both links that are
 * removable. Disabled drops the remove button and turns the link off, and read-only keeps the link.
 *
 * @category Components/Data Display/Tag
 */
export default function TagStates() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(10rem,1fr))] _gap:md _width:[100%] _max-width:[36rem] _margin-inline:[auto]">
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITag label="Bug" />
				<figcaption class="_font-size:xs _color:text-weak">Plain</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITag label="Bug" href="#labels-bug" />
				<figcaption class="_font-size:xs _color:text-weak">
					A link (try hovering or tabbing to it)
				</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITag label="Bug" removable={true} />
				<figcaption class="_font-size:xs _color:text-weak">Removable</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITag label="Bug" href="#labels-bug" removable={true} disabled={true} />
				<figcaption class="_font-size:xs _color:text-weak">Disabled</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ITag label="Bug" href="#labels-bug" removable={true} readonly={true} />
				<figcaption class="_font-size:xs _color:text-weak">Read-only</figcaption>
			</figure>
		</div>
	);
}
