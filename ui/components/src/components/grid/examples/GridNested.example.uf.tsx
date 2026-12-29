import "virtual:styleframe.css";
import { gridRecipe } from "virtual:styleframe";

import ICard from "../../card/styled/ICard.uf.tsx";

/** A picture 900px wide, in an item of its own. */
const CARDS =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22900%22%20height%3D%22300%22%20viewBox%3D%220%200%20150%2050%22%3E%3Crect%20width%3D%22150%22%20height%3D%2250%22%20fill%3D%22oklch(90%25%200.05%20160)%22%2F%3E%3Cg%20fill%3D%22oklch(55%25%200.14%20160)%22%3E%3Ccircle%20cx%3D%2225%22%20cy%3D%2225%22%20r%3D%226%22%2F%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2225%22%20r%3D%226%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2225%22%20r%3D%226%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E";

/**
 * A grid in a grid, each with as many columns as its own room fits, holding a word of 69 letters and
 * two pictures 900px wide.
 *
 * @category Components/Layout/Grid
 */
export default function GridNested() {
	return (
		<div class="_width:full">
			<div class={gridRecipe({ columns: "2", gap: "lg" })}>
				<section aria-labelledby="names">
					<h2 id="names">Long names</h2>
					<ul role="list" class={gridRecipe({ columnWidth: "sm", gap: "sm" })}>
						<li class="_display:flex">
							<ICard
								size="sm"
								class="_width:full"
								heading="Donaudampfschifffahrtselektrizitaetenhauptbetriebswerkbauunterbeamten"
								href="#company"
							/>
						</li>
						<li class="_display:flex">
							<ICard size="sm" class="_width:full" heading="Jacquard loom" href="#jacquard-loom" />
						</li>
					</ul>
				</section>
				<section aria-labelledby="pictures">
					<h2 id="pictures">Wide pictures</h2>
					<div class={gridRecipe({ columnWidth: "sm", gap: "sm" })}>
						<figure class="_margin:[0]">
							<img src={CARDS} alt="A punched card with three holes" width="900" height="300" />
						</figure>
						<svg
							viewBox="0 0 150 50"
							width="900"
							role="img"
							aria-label="Three gears of different sizes"
							fill="none"
							stroke="currentColor"
							stroke-width="4"
						>
							<circle cx="25" cy="25" r="16" />
							<circle cx="70" cy="25" r="20" />
							<circle cx="118" cy="25" r="12" />
						</svg>
					</div>
				</section>
			</div>
		</div>
	);
}
