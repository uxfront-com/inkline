import "virtual:styleframe.css";
import ITable from "../styled/ITable.uf.tsx";
import { COLUMNS, PEOPLE } from "./people";

const people = PEOPLE.slice(0, 2);
const looks = [
	{ id: "neutral-line", color: "neutral", variant: "line", caption: "Neutral, line" },
	{ id: "neutral-outline", color: "neutral", variant: "outline", caption: "Neutral, outline" },
	{ id: "light-line", color: "light", variant: "line", caption: "Light, line" },
	{ id: "light-outline", color: "light", variant: "outline", caption: "Light, outline" },
	{ id: "dark-line", color: "dark", variant: "line", caption: "Dark, line" },
	{ id: "dark-outline", color: "dark", variant: "outline", caption: "Dark, outline" },
] as const;

/**
 * Each color in both variants. `line` has lines between its rows, and `outline` a border around the
 * table too. `neutral` takes the page's own colors, so it follows the theme, and `light` and `dark`
 * keep theirs.
 *
 * @category Components/Data Display/Table
 */
export default function TableVariants() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,_minmax(min(16rem,_100%),_1fr))] _gap:xl _width:[100%]">
			{looks.map((look) => (
				<ITable
					key={look.id}
					id={look.id}
					caption={look.caption}
					columns={COLUMNS}
					rows={people}
					color={look.color}
					variant={look.variant}
				/>
			))}
		</div>
	);
}
