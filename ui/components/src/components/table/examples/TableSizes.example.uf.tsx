import "virtual:styleframe.css";
import ITable from "../styled/ITable.uf.tsx";
import { COLUMNS, PEOPLE } from "./people";

const people = PEOPLE.slice(0, 2);
const sizes = ["sm", "md", "lg"] as const;

/**
 * The three sizes, from the tightest to the roomiest. `md` is the default.
 *
 * @category Components/Data Display/Table
 */
export default function TableSizes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:[100%]">
			{sizes.map((size) => (
				<ITable
					key={size}
					id={`team-${size}`}
					caption={`Team, ${size}`}
					columns={COLUMNS}
					rows={people}
					size={size}
				/>
			))}
		</div>
	);
}
