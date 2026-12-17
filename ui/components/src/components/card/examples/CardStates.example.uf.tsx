import "virtual:styleframe.css";
import ICard from "../styled/ICard.uf.tsx";

/**
 * A card on its own, which has no states, and one that's a link, which shows hover and focus.
 *
 * @category Components/Layout/Card
 */
export default function CardStates() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(14rem,1fr))] _gap:lg _max-width:[36rem] _margin-inline:[auto]">
			<figure class="_display:flex _flex-direction:column _gap:xs _margin:[0]">
				<ICard heading="Difference Engine" class="_flex-grow:[1]">
					<p>A machine for working out tables of numbers.</p>
				</ICard>
				<figcaption class="_font-size:xs">Without a link, it has no states</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _gap:xs _margin:[0]">
				<ICard heading="Analytical Engine" href="#analytical-engine" class="_flex-grow:[1]">
					<p>A general-purpose mechanical computer.</p>
				</ICard>
				<figcaption class="_font-size:xs">A link (try hovering or tabbing to it)</figcaption>
			</figure>
		</div>
	);
}
