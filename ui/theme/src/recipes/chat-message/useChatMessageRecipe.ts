import { createUseRecipe } from "@styleframe/theme";

import { chatMessageBubbles } from "./chatMessageBubbles";

/** A dark theme around the message, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';
const FORCED_COLORS = "@media (forced-colors: active)";
const SOME_MOTION = "@media (prefers-reduced-motion: no-preference)";

/** The words around the bubble. They're softer than its own, and still at least 4.5:1 on the page. */
const QUIET_TEXT = "color-mix(in srgb, currentColor 80%, transparent)";

/** Each size's text and bubble. The bubble is the content recipe's at the same size. */
const sizeTokens = {
	sm: {
		"font-size": "@font-size.xs",
		"content.padding": "calc(@spacing * 0.5) calc(@spacing * 0.75)",
		"content.radius": "@border-radius.sm",
	},
	md: {
		"font-size": "@font-size.sm",
		"content.padding": "calc(@spacing * 0.75) calc(@spacing * 1)",
		"content.radius": "@border-radius.md",
	},
	lg: {
		"font-size": "@font-size.md",
		"content.padding": "calc(@spacing * 1) calc(@spacing * 1.25)",
		"content.radius": "@border-radius.lg",
	},
};

/** The bubble with no fill, border or padding, whose text is the page's. */
const noBubble = {
	"content.background": "transparent",
	"content.color": "inherit",
	"content.border-color": "transparent",
	"content.padding": "0",
	"content.radius": "0",
};

/**
 * Chat message root recipe — a flex container wrapping an optional leading
 * avatar/icon and a content bubble. Owns the side axis (start/end) for
 * alignment, with logical sides that flip under dir="rtl".
 *
 * It also styles the parts inside it by the `data-slot` `IChatMessage` renders:
 * the `avatar`, then the `body`, with the `header` (`author`, `time` and
 * `edited`), the `content`, which is the bubble, the `status` and the
 * `actions`. For markup of your own without those attributes, there are the
 * avatar, content and actions recipes.
 *
 * The parts take their look from `--chat-message--…` tokens, each set at zero
 * specificity, so one class of yours that sets one wins.
 */
export const useChatMessageRecipe = createUseRecipe(
	"chat-message",
	{
		base: {
			display: "flex",
			flexDirection: "row",
			alignItems: "flex-start",
			gap: "@0.75",
			width: "100%",
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			size: {
				sm: { gap: "@0.5" },
				md: { gap: "@0.75" },
				lg: { gap: "@1" },
			},
			variant: {
				solid: {},
				outline: {},
				soft: {},
				subtle: {},
				ghost: {},
			},
			side: {
				start: {
					justifyContent: "flex-start",
				},
				end: {
					justifyContent: "flex-start",
					flexDirection: "row-reverse",
				},
			},
		},
		// Each class only says which look it is, for the parts' rules below.
		compoundVariants: [
			{ match: { color: "light" as const }, className: "-color-light" },
			{ match: { color: "dark" as const }, className: "-color-dark" },
			{ match: { color: "neutral" as const }, className: "-color-neutral" },
			{ match: { variant: "solid" as const }, className: "-variant-solid" },
			{ match: { variant: "outline" as const }, className: "-variant-outline" },
			{ match: { variant: "soft" as const }, className: "-variant-soft" },
			{ match: { variant: "subtle" as const }, className: "-variant-subtle" },
			{ match: { variant: "ghost" as const }, className: "-variant-ghost" },
			{ match: { size: "sm" as const }, className: "-size-sm" },
			{ match: { size: "md" as const }, className: "-size-md" },
			{ match: { size: "lg" as const }, className: "-size-lg" },
			{ match: { side: "end" as const }, className: "-side-end" },
		],
		defaultVariants: {
			color: "neutral",
			size: "md",
			variant: "subtle",
			side: "start",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default colors may not define `color.focus`, so the ring falls
		// back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const defaults: Record<string, string> = {
			...noBubble,
			...sizeTokens.md,
			"max-width": "40rem",
			"failed.color": "@color.error",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`chat-message.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `chat-message.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useChatMessageRecipe: no \`chat-message.${name}\` token to set.`);
					}
					variable(token, value);
				}
			});

		// Every token on every message, so one inside another's content starts from its own.
		set(".chat-message", defaults);
		set(`${DARK} .chat-message`, { "failed.color": "@color.error-400" });
		set(".chat-message.-size-sm", sizeTokens.sm);
		set(".chat-message.-size-lg", sizeTokens.lg);
		for (const { match, css } of chatMessageBubbles) {
			const look = `.chat-message.-color-${match.color}.-variant-${match.variant}`;
			for (const [target, { background, color, borderColor }] of [
				[look, css],
				[`${DARK} ${look}`, css["&:dark"]],
			] as const) {
				set(target, {
					"content.background": background ?? "transparent",
					"content.color": color,
					"content.border-color": borderColor ?? "transparent",
				});
			}
		}
		// After the sizes, whose padding it takes away.
		set(".chat-message.-variant-ghost", noBubble);

		const body = '.chat-message > [data-slot="body"]';
		const slot = (name: string) => `${body} > [data-slot="${name}"]`;
		const inHeader = (name: string) => `${slot("header")} > [data-slot="${name}"]`;

		// The page moves focus here once "Try again" goes.
		selector(".chat-message:focus-visible", {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "4px",
			borderRadius: "@border-radius.md",
			[FORCED_COLORS]: {
				outlineColor: "Highlight",
			},
		});

		selector('.chat-message > [data-slot="avatar"]', {
			flex: "none",
		});
		selector(body, {
			// Holds the clipped name of a continued message, which would stretch the page otherwise.
			position: "relative",
			display: "flex",
			flexDirection: "column",
			alignItems: "flex-start",
			gap: "calc(@spacing * 0.25)",
			// It gets narrower than the code or the table in it, which then scroll in their own box.
			minWidth: "0",
			maxWidth: "@chat-message.max-width",
			fontSize: "@chat-message.font-size",
			lineHeight: "@line-height.normal",
			// A word with no spaces, like a web address, wraps rather than overflow.
			overflowWrap: "anywhere",
		});
		selector('.chat-message.-side-end > [data-slot="body"]', {
			alignItems: "flex-end",
		});

		selector(slot("header"), {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "baseline",
			columnGap: "calc(@spacing * 0.5)",
			maxWidth: "100%",
		});
		selector(inHeader("author"), {
			margin: "0",
			color: "inherit",
			fontSize: "inherit",
			fontWeight: "@font-weight.semibold",
			lineHeight: "inherit",
		});
		selector(`${inHeader("time")}, ${inHeader("edited")}, ${slot("status")}`, {
			color: QUIET_TEXT,
			fontSize: "0.857em",
		});

		// Clipped and never `display: none`, so people who jump to it still hear whose it is.
		selector(
			`.chat-message[data-continued] > [data-slot="body"] > [data-slot="header"] > [data-slot="author"]`,
			{
				position: "absolute",
				width: "1px",
				height: "1px",
				overflow: "hidden",
				clipPath: "inset(50%)",
				whiteSpace: "nowrap",
			},
		);
		// With nothing else in it, the header takes no room, so the bubbles of a run stay together.
		selector(
			`.chat-message[data-continued] > [data-slot="body"] > [data-slot="header"]:not(:has(> :not([data-slot="author"])))`,
			{ display: "contents" },
		);
		// Hidden with its space kept, so every bubble of a run lines up.
		selector('.chat-message[data-continued] > [data-slot="avatar"]', {
			visibility: "hidden",
		});

		selector(slot("content"), {
			boxSizing: "border-box",
			minWidth: "0",
			maxWidth: "100%",
			padding: "@chat-message.content.padding",
			// Forced colors draw a transparent border too, so every bubble has an edge there.
			border: "1px solid @chat-message.content.border-color",
			borderRadius: "@chat-message.content.radius",
			background: "@chat-message.content.background",
			color: "@chat-message.content.color",
		});
		selector(`${slot("content")} > :first-child`, { marginBlockStart: "0" });
		selector(`${slot("content")} > :last-child`, { marginBlockEnd: "0" });
		// The component hides a part with no words in it. This holds before its script runs too, and
		// where none does, for a part that's quite empty.
		selector(
			`.chat-message > [data-slot="avatar"]:empty, ${body} > :is([hidden], [data-slot="content"]:empty, [data-slot="actions"]:empty)`,
			{ display: "none" },
		);

		// A picture with a `data-slot` is a part of another component, like an Avatar's photo.
		selector(`${slot("content")} :is(img, svg, video):not([data-slot])`, {
			maxWidth: "100%",
		});
		selector(`${slot("content")} :is(img, video):not([data-slot])`, {
			height: "auto",
		});
		// Code keeps its lines and a table its columns, so each scrolls in its own box.
		const scrolls = `${slot("content")} :is(pre, [role="region"]):not([data-slot])`;
		selector(scrolls, {
			boxSizing: "border-box",
			maxWidth: "100%",
			overflowX: "auto",
			overflowWrap: "normal",
		});
		selector(`${scrolls}:focus-visible`, {
			// The bubble's text color, since the focus color may not show on a bubble of either theme.
			outline: "2px solid currentColor",
			outlineOffset: "2px",
		});

		selector(`.chat-message[data-status="failed"] > [data-slot="body"] > [data-slot="status"]`, {
			color: "@chat-message.failed.color",
		});
		// A sign beside the word, for a reply that's on its way. It's a border, which forced colors keep.
		selector(
			`.chat-message:is([data-status="waiting"], [data-status="streaming"]) > [data-slot="body"] > [data-slot="status"]::before`,
			{
				content: '""',
				display: "inline-block",
				marginInlineEnd: "0.5em",
				border: "0.25em solid currentColor",
				borderRadius: "50%",
				verticalAlign: "0.1em",
				[SOME_MOTION]: {
					animation: "chat-message-pulse 1.5s ease-in-out infinite",
				},
			},
		);
		s.keyframes("chat-message-pulse", {
			"50%": { opacity: "0.3" },
		});

		selector(slot("actions"), {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			gap: "calc(@spacing * 0.25)",
		});
	},
);
