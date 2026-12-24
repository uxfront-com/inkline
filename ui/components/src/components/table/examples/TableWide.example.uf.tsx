import "virtual:styleframe.css";
import ITable from "../styled/ITable.uf.tsx";
import { VISIT_COLUMNS, VISIT_ROWS } from "./orders";

/**
 * More columns than a phone fits. The table scrolls in a region of its own, and the page doesn't. A
 * shadow shows there's more to the side, and the arrow keys reach it.
 *
 * @category Components/Data Display/Table
 */
export default function TableWide() {
	return <ITable id="visits" caption="Visits by team" columns={VISIT_COLUMNS} rows={VISIT_ROWS} />;
}
