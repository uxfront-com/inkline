import { containerRecipe, gridRecipe } from "virtual:styleframe";

import ICard from "../../../src/components/card/styled/ICard.uf.tsx";
import type { GridRecipeProps } from "../../../src/recipes.ts";

const LONG = "Donaudampfschifffahrtselektrizitaetenhauptbetriebswerkbauunterbeamten";
const WIDE =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22900%22%20height%3D%2290%22%2F%3E";

interface GridCaseProps extends Pick<GridRecipeProps, "columns" | "gap"> {
	/** `recipe` is the three layouts, `long` two items too wide for a column, `nested` a grid in a grid, and `column` and `track` a Container in a flex column and in a grid's. */
	scenario?: "recipe" | "long" | "nested" | "column" | "track";
}

export default function GridCase({
	scenario = "recipe",
	columns = "fit",
	gap = "md",
}: GridCaseProps) {
	return (
		<div class="case-page">
			{scenario === "recipe" ? (
				<div>
					<article class={containerRecipe({ size: "prose" })} id="article">
						<p>{LONG}</p>
					</article>
					<ul role="list" class={gridRecipe({ gap })} id="cards">
						<li>
							<ICard heading="One" />
						</li>
						<li>
							<ICard heading="Two" />
						</li>
						<li>
							<ICard heading={LONG} />
						</li>
						<li>
							<ICard heading="Four" />
						</li>
					</ul>
					<div class={gridRecipe({ columns: "aside-end", gap: "lg" })} id="split">
						<main>{LONG}</main>
						<aside>{LONG}</aside>
					</div>
				</div>
			) : null}
			{scenario === "long" ? (
				<div class={gridRecipe({ columns, gap })} id="long">
					<section>
						<p>{LONG}</p>
						<img src={WIDE} alt="" width="900" height="90" />
						<div class="case-code" role="region" aria-label="Code" tabindex="0">
							{LONG}
						</div>
					</section>
					<svg viewBox="0 0 900 90" width="900" aria-hidden="true" />
				</div>
			) : null}
			{scenario === "nested" ? (
				<div class={gridRecipe({ columnWidth: "lg", gap: "lg" })} id="outer">
					<div class={gridRecipe({})} id="inner">
						<p>One</p>
						<p>Two</p>
					</div>
					<p>Three</p>
				</div>
			) : null}
			{scenario === "column" ? (
				<div class="case-column">
					<article class={containerRecipe({ size: "prose" })} id="short">
						Short
					</article>
				</div>
			) : null}
			{scenario === "track" ? (
				<div class="case-track">
					<article class={containerRecipe({})} id="track">
						<div class="case-code" role="region" aria-label="Code" tabindex="0">
							{LONG}
						</div>
					</article>
				</div>
			) : null}
		</div>
	);
}
