import "virtual:styleframe.css";
import { gridRecipe } from "virtual:styleframe";

import ICard from "../../card/styled/ICard.uf.tsx";

const projects = [
	{
		name: "Analytical Engine",
		href: "#analytical-engine",
		text: "A general-purpose mechanical computer, first described in 1837.",
	},
	{
		name: "Difference Engine",
		href: "#difference-engine",
		text: "A machine for working out tables of numbers.",
	},
	{
		name: "Note G",
		href: "#note-g",
		text: "Ada Lovelace's program for working out Bernoulli numbers on the Analytical Engine.",
	},
	{
		name: "Jacquard loom",
		href: "#jacquard-loom",
		text: "A loom that weaves the pattern on a chain of punched cards.",
	},
	{
		name: "Tide predictor",
		href: "#tide-predictor",
		text: "Wheels and pulleys that add up the pull of the moon and the sun.",
	},
	{
		name: "Slide rule",
		href: "#slide-rule",
		text: "Two scales that multiply as one slides along the other.",
	},
];

// `role="list"`, since Safari stops treating a list without bullets as one. A flex `<li>` makes the
// cards in a row one height.
/**
 * A list of linked cards, in as many columns as fit the room around it.
 *
 * @category Components/Layout/Grid
 */
export default function GridCards() {
	return (
		<div class="_width:full">
			<ul role="list" class={gridRecipe({})}>
				{projects.map((project) => (
					<li key={project.href} class="_display:flex">
						<ICard heading={project.name} href={project.href} class="_width:full">
							<p>{project.text}</p>
						</ICard>
					</li>
				))}
			</ul>
		</div>
	);
}
