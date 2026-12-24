import "virtual:styleframe.css";
import ITable from "../styled/ITable.uf.tsx";
import { COLUMNS, PEOPLE } from "./people";

/**
 * A team and their roles, with every other prop left to its default.
 *
 * @category Components/Data Display/Table
 */
export default function TablePlayground() {
	return <ITable id="team" caption="Team" columns={COLUMNS} rows={PEOPLE} />;
}
