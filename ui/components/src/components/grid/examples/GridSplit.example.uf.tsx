import "virtual:styleframe.css";
import { containerRecipe, gridRecipe } from "virtual:styleframe";

import ILink from "../../link/styled/ILink.uf.tsx";

// The Container keeps the main column's lines to a comfortable length on a wide screen.
/**
 * A main column beside a narrower one, which goes below it once the two no longer fit.
 *
 * @category Components/Layout/Grid
 */
export default function GridSplit() {
	return (
		<div class={containerRecipe({ size: "md" })}>
			<div class={gridRecipe({ columns: "aside-end", gap: "lg" })}>
				<main>
					<h2>The Difference Engine</h2>
					<p>
						Charles Babbage designed it to work out tables of numbers and print them, since the ones
						people worked out by hand were full of mistakes. He never finished it.
					</p>
					<p>
						The Science Museum in London built his second design from the original drawings, and it
						worked in 1991. It has about 4,000 moving parts, without the printer.
					</p>
				</main>
				<aside aria-labelledby="related">
					<h3 id="related">Related</h3>
					<ul role="list" class={gridRecipe({ gap: "sm" })}>
						<li>
							<ILink label="The Analytical Engine" href="#analytical-engine" />
						</li>
						<li>
							<ILink label="Note G, step by step" href="#note-g" />
						</li>
						<li>
							<ILink label="Punched cards, from looms to computers" href="#punched-cards" />
						</li>
					</ul>
				</aside>
			</div>
		</div>
	);
}
