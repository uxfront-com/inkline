import { createUseRecipe } from "@styleframe/theme";

import { avatarGroupCountColors } from "./avatarGroupCount";

/**
 * Each size's tokens: the Avatar's height and font size at that size, which the count shares, and how
 * far each face reaches over the next, a quarter of its height.
 */
const sizeTokens = {
	xs: { itemSize: "1.5rem", overlap: "0.375rem", countFontSize: "0.625rem" },
	sm: { itemSize: "2rem", overlap: "0.5rem", countFontSize: "0.75rem" },
	md: { itemSize: "2.5rem", overlap: "0.625rem", countFontSize: "0.875rem" },
	lg: { itemSize: "3rem", overlap: "0.75rem", countFontSize: "1rem" },
	xl: { itemSize: "4rem", overlap: "1rem", countFontSize: "1.25rem" },
} as const;

/** A dark theme around the group, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/**
 * The ring around each part, which the count's press area adds up with. The `border-width` tokens are
 * keywords, like `medium`, and `calc()` takes none of them.
 */
const RING_WIDTH = "2px";

/** In front of any level a group's faces reach. Focus wins over hover. */
const HOVERED_LEVEL = "10000";
const FOCUSED_LEVEL = "10001";

/** What people can press, in a face or as the count. */
const CONTROL = ":is(a, button)";

/**
 * Avatar group recipe — lays out multiple `.avatar` items in an overlapping
 * stack. Each avatar gets a ring (in the page background color) so overlapping
 * items read as separate, and a per-size negative margin controls the overlap
 * amount. Models the `button-group` coordination pattern: the size axis emits a
 * `-<size>` marker class that the setup selectors target.
 *
 * `.avatar` elements directly inside the group keep that look, the last one on
 * top. The parts `IAvatarGroup` renders are styled by their `data-slot`: `list`,
 * `item`, `link`, `count`, `rows`, `row` and `rest`. Its first face is on top.
 *
 * The parts read the standard's `--avatar-group--…` tokens, which are set at zero
 * specificity, so a single class of yours wins. `--avatar-group--ring--color` is
 * never set, so it can also come from whatever the group sits on, like a card.
 */
export const useAvatarGroupRecipe = createUseRecipe(
	"avatar-group",
	{
		base: {
			display: "inline-flex",
			alignItems: "center",
		},
		variants: {
			size: {
				xs: {},
				sm: {},
				md: {},
				lg: {},
				xl: {},
			},
		},
		compoundVariants: [
			{
				match: { size: "xs" as const },
				className: "-xs",
			},
			{
				match: { size: "sm" as const },
				className: "-sm",
			},
			{
				match: { size: "md" as const },
				className: "-md",
			},
			{
				match: { size: "lg" as const },
				className: "-lg",
			},
			{
				match: { size: "xl" as const },
				className: "-xl",
			},
		],
		defaultVariants: {
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Ring around each avatar so overlapping items stay visually separate.
		selector(".avatar-group > .avatar", {
			borderWidth: "@border-width.medium",
			borderStyle: "@border-style.solid",
			borderColor: "@color.background",
			boxSizing: "border-box",
		});

		// Bring the hovered avatar to the front of the stack.
		selector(".avatar-group > .avatar:hover", {
			zIndex: "1",
		});

		// Per-size overlap — negative margin on every avatar except the first.
		selector(".avatar-group.-xs > .avatar:not(:first-child)", {
			marginInlineStart: "-0.375rem",
		});
		selector(".avatar-group.-sm > .avatar:not(:first-child)", {
			marginInlineStart: "-0.5rem",
		});
		selector(".avatar-group.-md > .avatar:not(:first-child)", {
			marginInlineStart: "-0.625rem",
		});
		selector(".avatar-group.-lg > .avatar:not(:first-child)", {
			marginInlineStart: "-0.75rem",
		});
		selector(".avatar-group.-xl > .avatar:not(:first-child)", {
			marginInlineStart: "-1rem",
		});

		// Styleframe stops on a token it doesn't know, and a project may define only the ones this
		// recipe read before it styled the component's parts.
		const token = (name: string, fallback: string) =>
			s.root.variables.some((known) => known.name === name) ? `@${name}` : fallback;

		const focusColor = token("color.focus", token("color.primary", "currentColor"));
		const ringColor = "var(--avatar-group--ring--color, @color.background)";
		// How strong each state's fill is without the gray tokens, over the page's background.
		const mix = { rest: 12, hover: 20, pressed: 28 } as const;
		const countBackground = (state: keyof typeof mix, theme: "light" | "dark") =>
			token(
				avatarGroupCountColors.background[state][theme],
				`color-mix(in srgb, currentColor ${mix[state]}%, @color.background)`,
			);
		const countColor = (theme: "light" | "dark") =>
			token(avatarGroupCountColors.text[theme], "inherit");
		const squareRadius = token("border-radius.md", "0.25rem");

		const defaults = sizeTokens.md;
		const tokens = {
			itemSize: variable("avatar-group.item.size", defaults.itemSize, { default: true }),
			overlap: variable("avatar-group.overlap", defaults.overlap, { default: true }),
			rowGap: variable("avatar-group.row-gap", "0.25rem", { default: true }),
			ringWidth: variable("avatar-group.ring.width", RING_WIDTH, { default: true }),
			countRadius: variable("avatar-group.count.radius", "999px", { default: true }),
			countFontSize: variable("avatar-group.count.font-size", defaults.countFontSize, {
				default: true,
			}),
			countBackground: variable("avatar-group.count.background", countBackground("rest", "light"), {
				default: true,
			}),
			countColor: variable("avatar-group.count.color", countColor("light"), { default: true }),
		};
		selector(":where(.avatar-group)", ({ variable }) => {
			variable(tokens.itemSize, defaults.itemSize);
			variable(tokens.overlap, defaults.overlap);
			variable(tokens.rowGap, "0.25rem");
			variable(tokens.ringWidth, RING_WIDTH);
			variable(tokens.countRadius, "999px");
			variable(tokens.countFontSize, defaults.countFontSize);
			variable(tokens.countBackground, countBackground("rest", "light"));
			variable(tokens.countColor, countColor("light"));
		});
		selector(`:where(${DARK} .avatar-group)`, ({ variable }) => {
			variable(tokens.countBackground, countBackground("rest", "dark"));
			variable(tokens.countColor, countColor("dark"));
		});
		for (const [size, { itemSize, overlap, countFontSize }] of Object.entries(sizeTokens)) {
			selector(`:where(.avatar-group.-${size})`, ({ variable }) => {
				variable(tokens.itemSize, itemSize);
				variable(tokens.overlap, overlap);
				variable(tokens.countFontSize, countFontSize);
			});
		}
		selector(':where(.avatar-group[data-shape="square"])', ({ variable }) => {
			variable(tokens.countRadius, squareRadius);
		});
		// An overlap would leave 18px of an `xs` face to press, under the 24px WCAG 2.5.8 asks for.
		// One face people can press stops it for the whole group, so the faces stay even.
		selector(`:where(.avatar-group.-xs:has(> [data-slot="list"] ${CONTROL}))`, ({ variable }) => {
			variable(tokens.overlap, "0rem");
		});

		// Keeps the faces' levels in the group, so none covers a menu elsewhere on the page.
		selector('.avatar-group:has(> [data-slot="list"])', {
			isolation: "isolate",
			maxWidth: "100%",
			verticalAlign: "middle",
		});

		// Every face steps back over the one before it, the first of each row too. The list's padding
		// takes that step in, so every row starts on the group's edge, in either direction.
		const list = '.avatar-group > [data-slot="list"]';
		const item = '.avatar-group [data-slot="item"]';
		selector(list, {
			display: "flex",
			flexWrap: "wrap",
			rowGap: "@avatar-group.row-gap",
			minWidth: "0",
			margin: "0",
			padding: "0",
			paddingInlineStart: "@avatar-group.overlap",
			listStyle: "none",
			outline: "none",
		});
		selector(item, {
			position: "relative",
			zIndex: "var(--avatar-group--level)",
			display: "flex",
			margin: "0",
			marginInlineStart: "calc(@avatar-group.overlap * -1)",
			padding: "0",
		});
		selector(`${item}:hover`, {
			zIndex: HOVERED_LEVEL,
		});
		selector(`${item}:focus-within`, {
			zIndex: FOCUSED_LEVEL,
		});

		// The ring is a border, since forced colors mode keeps borders and drops shadows.
		selector(`${item} .avatar`, {
			boxSizing: "border-box",
			border: `@avatar-group.ring.width solid ${ringColor}`,
			backgroundClip: "padding-box",
		});
		selector(`${item} .avatar > [data-slot="status"]`, {
			background: ringColor,
		});

		// The focus ring follows the face's shape, with the group's ring as the gap between them.
		selector(`${item} ${CONTROL}:has(.avatar)`, {
			display: "flex",
		});
		selector(`${item} ${CONTROL}:focus-visible:has(.avatar)`, {
			outline: "none",
		});
		selector(`${item} ${CONTROL}:focus-visible .avatar`, {
			outline: `2px solid ${focusColor}`,
		});
		// The list takes focus only when nothing left in the group can.
		selector(`${list}:focus-visible`, {
			borderRadius: squareRadius,
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});

		// The count is as tall as a face. The last face lies over its start, so it's wider by that
		// much, and the part people see and press is never under 24px.
		const count = '.avatar-group > [data-slot="count"]';
		const pressableCount = `.avatar-group > ${CONTROL}[data-slot="count"]`;
		selector(count, {
			position: "relative",
			// With the faces on several rows, it stays beside the last.
			alignSelf: "flex-end",
			display: "inline-flex",
			flexShrink: "0",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			minWidth: "calc(@avatar-group.item.size + @avatar-group.overlap)",
			height: "@avatar-group.item.size",
			margin: "0",
			marginInlineStart: "calc(@avatar-group.overlap * -1)",
			padding: "0 0.25rem",
			paddingInlineStart: "calc(@avatar-group.overlap + 0.25rem)",
			border: `@avatar-group.ring.width solid ${ringColor}`,
			borderRadius: "@avatar-group.count.radius",
			backgroundColor: "@avatar-group.count.background",
			backgroundClip: "padding-box",
			color: "@avatar-group.count.color",
			font: "inherit",
			fontSize: "@avatar-group.count.font-size",
			fontWeight: token("font-weight.medium", "500"),
			lineHeight: "1",
			textDecoration: "none",
			whiteSpace: "nowrap",
			// Keeps the plus before the number in right-to-left text too.
			unicodeBidi: "plaintext",
		});
		selector(pressableCount, {
			cursor: "pointer",
		});
		// Its corners can be pressed too, since a 24px square doesn't fit in an `xs` circle.
		selector(`${pressableCount}::after`, {
			position: "absolute",
			inset: "calc(@avatar-group.ring.width * -1)",
			content: '""',
		});
		// Hover, only where there's a pointer that hovers, since a tap would leave it on. Pressed comes
		// after it, at the same specificity, so the open count looks open under the pointer too.
		selector(`${pressableCount}:hover`, {
			"@media (hover: hover)": {
				"--avatar-group--count--background": countBackground("hover", "light"),
			},
		});
		selector(`${DARK} ${pressableCount}:hover`, {
			"@media (hover: hover)": {
				"--avatar-group--count--background": countBackground("hover", "dark"),
			},
		});
		const pressed = [`${pressableCount}:active`, `${pressableCount}[aria-expanded="true"]`];
		selector(pressed.join(", "), ({ variable }) => {
			variable(tokens.countBackground, countBackground("pressed", "light"));
		});
		selector(pressed.map((each) => `${DARK} ${each}`).join(", "), ({ variable }) => {
			variable(tokens.countBackground, countBackground("pressed", "dark"));
		});
		selector(`${count}:focus-visible`, {
			zIndex: FOCUSED_LEVEL,
			outline: `2px solid ${focusColor}`,
		});

		// The panel's names, one to a line, each tall enough to press.
		selector('.avatar-group [data-slot="rows"]', {
			display: "grid",
			gap: "0.25rem",
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
		selector('.avatar-group :is([data-slot="row"], [data-slot="rest"])', {
			minWidth: "0",
			margin: "0",
			padding: "0",
			lineHeight: "1.5rem",
		});
		selector('.avatar-group [data-slot="row"] > a', {
			display: "inline-block",
			minWidth: "1.5rem",
			maxWidth: "100%",
			color: "inherit",
			textDecoration: "underline",
			textUnderlineOffset: "0.2em",
		});
		selector('.avatar-group [data-slot="row"] > a:focus-visible', {
			borderRadius: "0.125rem",
			outline: `2px solid ${focusColor}`,
		});

		// Forced colors mode drops the fills, so each edge takes the text's color, and the outlines
		// the system's own.
		selector(`${item} .avatar, ${count}`, {
			"@media (forced-colors: active)": {
				borderColor: "CanvasText",
			},
		});
		selector(
			[
				`${item} ${CONTROL}:focus-visible .avatar`,
				`${list}:focus-visible`,
				`${count}:focus-visible`,
				'.avatar-group [data-slot="row"] > a:focus-visible',
			].join(", "),
			{
				"@media (forced-colors: active)": {
					outlineColor: "Highlight",
				},
			},
		);
	},
);
