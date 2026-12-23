/** What the four Tabs recipes share, so a color, a size or a mark has one home. */

export const tabsColors = ["light", "dark", "neutral"] as const;
export const tabsVariants = ["line", "pill", "soft"] as const;
export const tabsSizes = ["sm", "md", "lg"] as const;

export type TabsSize = (typeof tabsSizes)[number];

/** The colors of a set of tabs on a light surface, and on a dark one. */
export const onLight = {
	/** A closed tab's text. */
	text: "@color.gray-600",
	/** The open tab's text and its mark, and the text of a tab under the pointer. */
	open: "@color.gray-900",
	/** The rule a `line` list draws. It's decoration, since the mark says which tab is open. */
	line: "@color.gray-200",
	/** The bar a `pill` list draws. */
	track: "@color.gray-100",
	/** The open tab's surface in a `pill` list. */
	raised: "@color.white",
	/** The fill of a `soft` tab that's open or under the pointer. */
	tint: "@color.gray-100",
};
const onDark: typeof onLight = {
	text: "@color.gray-400",
	open: "@color.white",
	line: "@color.gray-700",
	track: "@color.gray-800",
	raised: "@color.gray-900",
	tint: "@color.gray-800",
};

/** Each color in the light and the dark theme. `light` and `dark` stay the same in both. */
export const tabsPalettes = [
	{ color: "light", light: onLight, dark: onLight },
	{ color: "dark", light: onDark, dark: onDark },
	{ color: "neutral", light: onLight, dark: onDark },
] as const;

/** Each size, with its spaces as multiples of `@spacing`. */
export const tabsSizeValues = {
	sm: {
		gap: 0.5,
		listGap: 0.25,
		paddingBlock: 0.375,
		paddingInline: 0.625,
		tabGap: 0.375,
		fontSize: "@font-size.xs",
	},
	md: {
		gap: 0.75,
		listGap: 0.375,
		paddingBlock: 0.5,
		paddingInline: 0.75,
		tabGap: 0.375,
		fontSize: "@font-size.sm",
	},
	lg: {
		gap: 1,
		listGap: 0.5,
		paddingBlock: 0.625,
		paddingInline: 0.875,
		tabGap: 0.5,
		fontSize: "@font-size.md",
	},
} satisfies Record<TabsSize, Record<string, number | string>>;

/** How thick the open tab's mark is, on its edge that faces the panel. */
export const TABS_MARK_SIZE = "2px";
