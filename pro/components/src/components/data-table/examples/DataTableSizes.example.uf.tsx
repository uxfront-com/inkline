import "virtual:styleframe.css";
import IDataTable from "../styled/IDataTable.uf.tsx";
import { COLUMNS, ORDERS } from "./orders";

const sizes = ["sm", "md", "lg"] as const;

/**
 * The three sizes, from `sm` to `lg`. Each sets the search, the rows and the pages together.
 *
 * @category Components/Data Display/Data Table
 * @requires interactivity
 */
export default function DataTableSizes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:[100%]">
			{sizes.map((size) => (
				<IDataTable
					key={size}
					id={`orders-${size}`}
					caption={`Orders, ${size}`}
					columns={COLUMNS}
					rows={ORDERS}
					pageSize={3}
					size={size}
				/>
			))}
		</div>
	);
}
