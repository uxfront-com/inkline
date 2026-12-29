import type { FamilyLists } from "../../../../../ui/components/scripts/families.ts";

export default {
	functions: [
		{
			module: "headless/data",
			values: [
				"fill",
				"pageAfter",
				"searchText",
				"selectedIn",
				"sortText",
				"tableColumns",
				"viewOf",
			],
			types: [],
			// The page a server renders is worked out with them.
			onServer: true,
		},
	],
	types: [
		"DataTableBaseProps",
		"DataTableBulkBaseProps",
		"DataTableCellRow",
		"DataTableColumn",
		"DataTableQuery",
		"DataTableRootBaseProps",
		"DataTableRow",
		"DataTableSort",
		"DataTableView",
	],
} satisfies FamilyLists;
