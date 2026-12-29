import "virtual:styleframe.css";
import IDataTable from "../styled/IDataTable.uf.tsx";
import { COLUMNS, ORDERS } from "./orders";

/**
 * Orders people search, sort and page through, with every other prop left to its default.
 *
 * @category Components/Data Display/Data Table
 * @order 1
 * @requires interactivity
 */
export default function DataTablePlayground() {
	return <IDataTable id="orders" caption="Orders" columns={COLUMNS} rows={ORDERS} />;
}
