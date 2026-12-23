import "virtual:styleframe.css";
import "./LinkStates.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * A link at rest, and as it looks on hover, with keyboard focus and once visited. The recipe has no
 * style of its own for a visited link, so the last one takes its color from a class.
 *
 * @category Components/Navigation/Link
 */
export default function LinkStates() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(8rem,1fr))] _gap:md _width:[100%] _max-width:[36rem] _margin-inline:[auto] _font-size:sm">
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ILink label="Invoices" href="#invoices" />
				<figcaption class="_font-size:xs _color:text-weak">Rest</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ILink class="link-state-hover" label="Invoices" href="#invoices" />
				<figcaption class="_font-size:xs _color:text-weak">Hover</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ILink class="link-state-focus" label="Invoices" href="#invoices" />
				<figcaption class="_font-size:xs _color:text-weak">Focus</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<ILink class="link-state-visited" label="Invoices" href="#invoices" />
				<figcaption class="_font-size:xs _color:text-weak">Visited, once you press it</figcaption>
			</figure>
		</div>
	);
}
