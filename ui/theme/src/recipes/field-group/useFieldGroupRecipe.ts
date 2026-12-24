import { createUseRecipe } from "@styleframe/theme";

/** From this width up, a `responsive` group is a row. Below it, it's a column. */
const WIDE = "@media (min-width: 40rem)";
const NARROW = "@media (max-width: 39.99rem)";

/** What joins. The Combobox carries `.select` as well. */
const CONTROL = ':is(.input, .textarea, .select, .button, .badge, [data-slot="text"])';
const FIELD = ":is(.input, .textarea, .select)";
// A solid button in an Input's actions belongs to the Input.
const SOLID = `.button[data-variant="solid"]:not(${FIELD} *)`;
const OVERLAY = ":is([popover], dialog, .tooltip)";
const DISABLED = ':is(:disabled, [aria-disabled="true"])';

/**
 * A group, with everything in its overlays, which it leaves alone. A group can itself sit in an
 * overlay of another group, so every seam is written for the two.
 */
const LEVELS = [
	{ group: ".field-group", overlaid: `.field-group ${OVERLAY} *` },
	{
		group: `.field-group ${OVERLAY} .field-group`,
		overlaid: `.field-group ${OVERLAY} .field-group ${OVERLAY} *`,
	},
];
type Level = (typeof LEVELS)[number];

/** A control that counts: it's visible, and in no overlay. */
const counted = ({ overlaid }: Level, what = CONTROL) =>
	`${what}:not([hidden], [hidden] *, ${overlaid})`;

/** An element that is one, or holds one, however deep. */
const holding = (what: string) => `:is(${what}, :has(${what}))`;

/** What `:has()` takes to find one in the sibling that comes after `between` others. */
const sibling = (what: string, between = 0) => {
	const place = `+ ${"* + ".repeat(between)}`;
	return `${place}${what}, ${place}* ${what}`;
};

/**
 * The group's own controls, of one kind and in one state. `child` narrows them to the ones that
 * are, or are in, the children of the group it finds. The conditions sit in `:where()`, so each
 * rule here has the same weight, and a later one wins.
 */
const controls = ({
	axis = "",
	what = CONTROL,
	state = "",
	child,
}: {
	axis?: string;
	what?: string;
	state?: string;
	child?: (level: Level) => string;
}) =>
	LEVELS.map((level) => {
		const { group, overlaid } = level;
		const place = child?.(level);
		// The group is tested before any `:has()`, or a change in one group makes the browser look
		// through every group on the page.
		const inside = place && `:is(${group}${axis} > *)${place}`;
		return `${group}${axis} ${what}:where(:not(${CONTROL} *, ${overlaid}))${
			inside ? `:where(${inside}, ${inside} *)` : ""
		}${state}`;
	}).join(", ");

/** The children of the group with a control somewhere after them, and somewhere before them. */
const beforeAnother = (level: Level) => `:has(~ ${counted(level)}, ~ * ${counted(level)})`;
const afterAnother = (level: Level) => `:is(${holding(counted(level))} ~ *)`;

/**
 * The children whose next control, and whose last one, is a solid button. Up to two children that
 * hold no control can sit between the two, like a menu and a tooltip.
 */
const beforeSolid = (level: Level) => {
	const no = `:not(:has(${sibling(counted(level))}))`;
	const nor = `:not(:has(${sibling(counted(level), 1)}))`;
	const [near, far, farthest] = [0, 1, 2].map((n) => `:has(${sibling(counted(level, SOLID), n)})`);
	return `:is(${near}, ${no}:is(${far}, ${nor}${farthest}))`;
};
const afterSolid = (level: Level) => {
	const solid = holding(counted(level, SOLID));
	const gap = `:not(${holding(counted(level))})`;
	return `:is(${solid}, ${solid} + ${gap}, ${solid} + ${gap} + ${gap}) + *`;
};

/** The children of the group that `child` finds. */
const children = (child: (level: Level) => string) =>
	LEVELS.map((level) => `:is(${level.group} > *):is(${child(level)})`).join(", ");

/** A share of the line between two solid buttons: the label's color, which 80% keeps at 3:1. */
const line = (share: string) =>
	`color-mix(in srgb, currentColor calc(var(--field-group--line--strength, 80%) * ${share}), transparent)`;

const inRow = (side: string) => line(`var(--field-group--solid-${side}) * var(--field-group--row)`);
const inColumn = (side: string) =>
	line(`var(--field-group--solid-${side}) * (1 - var(--field-group--row))`);

/** What a row and a column do to a control with another one after it, and before it. */
const ROW = {
	first: { borderStartEndRadius: "0", borderEndEndRadius: "0" },
	next: { marginInlineStart: "-1px", borderStartStartRadius: "0", borderEndStartRadius: "0" },
};
const COLUMN = {
	first: { borderEndStartRadius: "0", borderEndEndRadius: "0" },
	next: { marginBlockStart: "-1px", borderStartStartRadius: "0", borderStartEndRadius: "0" },
};

/**
 * Field group recipe for joining bordered controls (input, textarea, select, combobox, button,
 * badge and text in a `data-slot="text"`) into a single visual unit.
 *
 * Any number of them join in any order, as children of the group or in a wrapper, one control in
 * each child. Corners at a seam are square, and the outer ones stay round. Every control keeps its
 * four borders and overlaps the one before it by 1px, and the one that matters most is on top: the
 * focused one, then one in error, then the hovered one, with a disabled one at the bottom.
 *
 * `horizontal` is a row, `vertical` a column, and `responsive` a column under 40rem and a row from
 * there up. `block` makes the group fill its container.
 *
 * What's `hidden` doesn't count, and neither does a popover, dialog or tooltip in the group. The
 * controls in one keep their own look, and so does a button inside a field. Two solid buttons are
 * told apart by a line, which needs their `data-variant="solid"`.
 *
 * It reads `--field-group--focus-band`, the color around a focus ring, which is the page's by
 * default. Set it on a group that sits on another color.
 */
export const useFieldGroupRecipe = createUseRecipe(
	"field-group",
	{
		base: {
			display: "inline-flex",
			verticalAlign: "middle",
			position: "relative",
		},
		variants: {
			orientation: {
				horizontal: {
					flexDirection: "row",
				},
				vertical: {
					flexDirection: "column",
				},
				// A column on a phone and a row above it, which the setup below writes.
				responsive: {},
			},
			block: {
				true: {
					display: "flex",
					width: "100%",
				},
				false: {},
			},
		},
		compoundVariants: [
			{
				match: { orientation: "horizontal" as const },
				className: "-horizontal",
			},
			{
				match: { orientation: "vertical" as const },
				className: "-vertical",
			},
			{
				match: { orientation: "responsive" as const },
				className: "-responsive",
			},
			{
				match: { block: "true" as const },
				className: "-block",
			},
		],
		defaultVariants: {
			orientation: "horizontal",
			block: "false",
		},
	},
	(s) => {
		const { selector } = s;

		selector(".field-group", {
			// What's on top is on top in the group, and never over the rest of the page.
			isolation: "isolate",
			maxWidth: "100%",
			// 1 where the group runs right to left, for the parts with a `dir` of their own.
			"--field-group--rtl": "var(--field-group--dir, 0)",
			// 1 in a row, and 0 in a column.
			"--field-group--row": "1",
		});
		selector(".field-group.-vertical", { "--field-group--row": "0" });
		selector(".field-group.-responsive", {
			[NARROW]: { "--field-group--row": "0", display: "flex", flexDirection: "column" },
		});

		// Text has no look of its own. The seams come after it, and square its corners.
		selector(controls({ what: '[data-slot="text"]' }), {
			display: "inline-flex",
			alignItems: "center",
			paddingBlock: "0.125rem",
			paddingInline: "var(--field-group--text--padding, 0.75rem)",
			borderWidth: "1px",
			borderStyle: "solid",
			borderColor: "var(--field-group--text--border-color, var(--color--gray-450))",
			borderRadius: "var(--field-group--text--radius, var(--border-radius--md))",
			background: "var(--field-group--text--background, transparent)",
			fontSize: "var(--field-group--text--font-size, var(--font-size--sm))",
			whiteSpace: "nowrap",
		});

		for (const { child, side } of [
			{ child: beforeAnother, side: "first" },
			{ child: afterAnother, side: "next" },
		] as const) {
			// For the parts with a `dir` of their own, below.
			const mark = { [`--field-group--${side}`]: "1" };
			selector(controls({ axis: ".-horizontal", child }), { ...mark, ...ROW[side] });
			selector(controls({ axis: ".-vertical", child }), COLUMN[side]);
			selector(controls({ axis: ".-responsive", child }), {
				[NARROW]: COLUMN[side],
				[WIDE]: { ...mark, ...ROW[side] },
			});
		}

		// Two solid buttons are told apart by a line in their label's color. The child of the group
		// knows the button beside it, and both draw the line over their border, so it shows whichever
		// of them is on top.
		selector(".field-group > *", {
			"--field-group--solid-before": "0",
			"--field-group--solid-after": "0",
		});
		selector(children(afterSolid), { "--field-group--solid-before": "1" });
		selector(children(beforeSolid), { "--field-group--solid-after": "1" });
		selector(controls({ what: SOLID, state: "::after" }), {
			content: "''",
			position: "absolute",
			inset: "-1px",
			pointerEvents: "none",
			borderWidth: "1px",
			borderStyle: "solid",
			borderInlineStartColor: inRow("before"),
			borderInlineEndColor: inRow("after"),
			borderBlockStartColor: inColumn("before"),
			borderBlockEndColor: inColumn("after"),
			// Forced colors draw every border, and the buttons' own is already there.
			"@media (forced-colors: active)": { content: "none" },
		});

		useOwnDirection(selector);

		// Which one is on top. The child of the group knows the state, and its control reads it. The
		// states sit in `:where()`, so the later one wins: a button that loads keeps its focus ring.
		const order = (state: string, place: string) =>
			selector(`.field-group > :where(${state})`, { "--field-group--order": place });
		const disabled = `:is(.button:not(${FIELD} *), [data-slot="control"])${DISABLED}`;
		order("*", "1");
		// A tap leaves `:hover` behind on a touch screen.
		selector(".field-group > :where(:hover)", {
			"@media (hover: hover)": { "--field-group--order": "2" },
		});
		order(holding(disabled), "0");
		order(':has([data-slot="control"][aria-invalid="true"])', "3");
		order(":focus-within", "4");
		selector(controls({}), { position: "relative", zIndex: "var(--field-group--order)" });

		// A band of the page's color around the ring, so it shows on a neighbor of its own color. A
		// field in error draws its second pixel of border with the same property.
		const ring =
			':is(.button:focus-visible, .input:focus-within, .textarea:focus-within, .select:has(> [data-slot="control"]:focus-visible))';
		const band = "0 0 0 6px var(--field-group--focus-band, var(--color--background, Canvas))";
		selector(controls({ state: ring }), { boxShadow: band });
		selector(controls({ state: `${ring}:has([aria-invalid="true"])` }), {
			boxShadow: `inset 0 0 0 1px var(--color--error), ${band}`,
		});

		// In a row, fields take the slack, and so does what holds one. An Input can get as narrow as
		// it has to, and a Select keeps the room for a short value beside its arrow.
		const fields = (what: string, minWidth: string) =>
			selector(
				LEVELS.map((level) => {
					const row = `${level.group}:not(.-vertical)`;
					return `${row} :not(${CONTROL} *):is(${counted(level, what)}, :not(${CONTROL}):has(${counted(level, what)}))`;
				}).join(", "),
				{ flexGrow: "1", minWidth },
			);
		fields(FIELD, "0");
		fields(".select", "var(--field-group--select--min-width, 6rem)");
		fields(".combobox", "var(--field-group--combobox--min-width, 8.5rem)");

		// A button wraps its label when there's no room, and is never narrower than its words.
		selector(controls({ what: ".button:not([data-icon-only])" }), { minWidth: "min-content" });
		selector(controls({ axis: ".-block", what: ".button" }), { flexBasis: "0", flexGrow: "1" });

		// In a column, a neighbor above and one below can each cover 1px, so the smallest Select and
		// Combobox keep 24px to press. The other controls are taller than that already.
		const smallest = '.select[data-size="xs"]';
		const minHeight = { minHeight: "calc(1.5rem + 2px)" };
		selector(controls({ axis: ".-vertical", what: smallest }), minHeight);
		selector(controls({ axis: ".-responsive", what: smallest }), { [NARROW]: minHeight });
		// The larger touch area stops at the seam.
		const touch = { what: ".button", state: "::before" };
		selector(controls({ axis: ".-horizontal", ...touch }), { insetInline: "0" });
		selector(controls({ axis: ".-vertical", ...touch }), { insetBlock: "0" });
		selector(controls({ axis: ".-responsive", ...touch }), {
			[NARROW]: { insetBlock: "0" },
			[WIDE]: { insetInline: "0" },
		});
	},
);

/** The controls with a `dir` of their own, or in a wrapper with one. */
const ownDirection = (axis: string, what = CONTROL, pseudo = "") =>
	controls({ axis, what, state: `:where(.field-group [dir], .field-group [dir] *)${pseudo}` });

/**
 * What's at a physical side: `start` in a left-to-right group, and `end` in a right-to-left one.
 */
const physical = (start: string, end: string) =>
	`(var(--field-group--${start}, 0) * (1 - var(--field-group--rtl)) + var(--field-group--${end}, 0) * var(--field-group--rtl))`;

/** A control's own radius, which its corners are worked out from. */
const own = (value: string) => ({ "--field-group--radius": value });

/**
 * Logical sides follow the element's own `dir`, and a row follows the group's. The two differ for
 * `https://` with `dir="ltr"`, or a field with `dir="auto"`, in a right-to-left group. So a part
 * with a `dir`, or in a wrapper with one, takes its seams by physical sides, from the group's
 * direction. That comes from the closest `dir` around the group, like the Progress's: `:dir()`
 * won't do, since a build can turn it into a list of `:lang()`s.
 */
function useOwnDirection(
	selector: (query: string, declarations: Record<string, string | Record<string, string>>) => void,
) {
	selector('[dir="ltr"]', { "--field-group--dir": "0" });
	selector('[dir="rtl"]', { "--field-group--dir": "1" });

	// The corners are worked out here, and not only squared, so each control's radius goes by size.
	const radius = "var(--field-group--radius)";
	const left = `calc(${radius} * (1 - ${physical("next", "first")}))`;
	const right = `calc(${radius} * (1 - ${physical("first", "next")}))`;
	const overlap = "-1px * var(--field-group--next, 0)";
	const small = "var(--border-radius--sm)";
	const medium = "var(--border-radius--md)";
	const large = "var(--border-radius--lg)";
	const badge = (value: string) => own(`var(--badge--radius, ${value})`);
	const rows: Array<[what: string, declarations: Record<string, string>]> = [
		[
			CONTROL,
			{
				...own(medium),
				marginLeft: `calc(${overlap} * (1 - var(--field-group--rtl)))`,
				marginRight: `calc(${overlap} * var(--field-group--rtl))`,
				borderTopLeftRadius: left,
				borderBottomLeftRadius: left,
				borderTopRightRadius: right,
				borderBottomRightRadius: right,
			},
		],
		[':is(.input, .textarea):is([data-size="xs"], [data-size="sm"])', own(small)],
		[':is(.input, .textarea, .button)[data-size="xl"]', own(large)],
		// These have a variable for it.
		[".select", own("var(--select--radius)")],
		['[data-slot="text"]', own(`var(--field-group--text--radius, ${medium})`)],
		[".badge", badge(medium)],
		['.badge[data-size="xs"]', badge(small)],
		['.badge[data-size="xl"]', badge(large)],
	];
	for (const [what, declarations] of rows) {
		selector(ownDirection(".-horizontal", what), declarations);
		selector(ownDirection(".-responsive", what), { [WIDE]: declarations });
	}

	selector(ownDirection("", SOLID, "::after"), {
		borderLeftColor: line(`${physical("solid-before", "solid-after")} * var(--field-group--row)`),
		borderRightColor: line(`${physical("solid-after", "solid-before")} * var(--field-group--row)`),
	});
}
