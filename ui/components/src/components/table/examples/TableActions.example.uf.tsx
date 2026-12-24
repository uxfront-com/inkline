import "virtual:styleframe.css";
import "./TableActions.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import ITable from "../styled/ITable.uf.tsx";
import type { TableColumn } from "../types.ts";
import { PEOPLE } from "./people";

const columns: Array<TableColumn> = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "Role" },
	{ key: "actions", label: "Actions", align: "end", hiddenLabel: true },
];
const people = PEOPLE.slice(0, 3);

/**
 * A link that opens the row, stretched over all of it, one button for what people do most, and a
 * Dropdown Menu for the rest. Each button's name says whose row it's in.
 *
 * @category Components/Data Display/Table
 */
export default function TableActions() {
	return (
		<ITable id="people" caption="People" columns={columns} rows={people}>
			{{
				cell: ({ row, column, value }) => (
					<>
						{column.key === "name" ? (
							<a href={`#${row.id}`} class="table-actions-link _color:text">
								{row.name}
							</a>
						) : column.key === "actions" ? (
							<div class="table-actions-buttons _display:inline-flex _gap:xs">
								<IButton size="xs" variant="ghost" label="Edit" ariaLabel={`Edit ${row.name}`} />
								<IButton
									size="xs"
									variant="ghost"
									iconOnly={true}
									label={`More actions for ${row.name}`}
									popovertarget={`more-${row.id}`}
									ariaHaspopup="menu"
								>
									{{
										leading: () => (
											<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
												<circle cx="5" cy="12" r="1.75" />
												<circle cx="12" cy="12" r="1.75" />
												<circle cx="19" cy="12" r="1.75" />
											</svg>
										),
									}}
								</IButton>
								<IDropdownMenu id={`more-${row.id}`}>
									<IDropdownMenuItem>Change role</IDropdownMenuItem>
									<IDropdownMenuItem>Send a message</IDropdownMenuItem>
									<IDropdownMenuItem destructive={true}>Remove from team</IDropdownMenuItem>
								</IDropdownMenu>
							</div>
						) : (
							value
						)}
					</>
				),
			}}
		</ITable>
	);
}
