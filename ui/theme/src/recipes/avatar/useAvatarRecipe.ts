import { createUseRecipe } from "@styleframe/theme";

import { avatarStatusColors, avatarStatusSizes } from "./avatarStatus";

/** The dark theme, nested in a selector, as Styleframe's dark modifier writes it. */
const DARK = ':is(.dark-theme, [data-theme="dark"]) &';

/** The ring around the status's dot, drawn outside it. */
const STATUS_RING = "2px";

/** How long the initials wait beside a photo that's still loading. */
const FALLBACK_WAIT = "300ms";

/** The two parts that show when there's no photo. */
const FALLBACK = ':is([data-slot="initials"], [data-slot="icon"])';

/**
 * Avatar recipe — a circular (or square) container that shows a user image with
 * a text/initials fallback. The fallback surface is driven by a Minimal color
 * pattern (primary / light / dark / neutral) and a solid / soft variant. The
 * `<img>` child is clipped to the avatar shape via the setup selector below, so
 * the avatar can stay `position: relative` (no `overflow: hidden`) and still
 * host an `.avatar-badge` status dot at its edge.
 *
 * The parts `IAvatar` renders are styled by their `data-slot`: `initials`,
 * `icon`, `image` and `status`. Those selectors match only inside an `.avatar`
 * that has such a part, so markup of your own keeps the look it had.
 */
export const useAvatarRecipe = createUseRecipe(
	"avatar",
	{
		base: {
			position: "relative",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			flexShrink: "0",
			fontWeight: "@font-weight.medium",
			lineHeight: "1",
			textTransform: "uppercase",
			userSelect: "none",
			verticalAlign: "middle",
		},
		variants: {
			color: {
				primary: {},
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				solid: {},
				soft: {},
			},
			shape: {
				circle: {
					borderRadius: "@border-radius.full",
				},
				square: {
					borderRadius: "@border-radius.md",
				},
			},
			size: {
				xs: {
					width: "@1.5",
					height: "@1.5",
					fontSize: "@font-size.2xs",
				},
				sm: {
					width: "@2",
					height: "@2",
					fontSize: "@font-size.xs",
				},
				md: {
					width: "@2.5",
					height: "@2.5",
					fontSize: "@font-size.sm",
				},
				lg: {
					width: "@3",
					height: "@3",
					fontSize: "@font-size.md",
				},
				xl: {
					width: "@4",
					height: "@4",
					fontSize: "@font-size.lg",
				},
			},
		},
		compoundVariants: [
			// Primary (semantic, adapts to dark mode)
			{
				match: { color: "primary" as const, variant: "solid" as const },
				css: {
					background: "@color.primary",
					color: "@color.white",
				},
			},
			{
				match: { color: "primary" as const, variant: "soft" as const },
				css: {
					background: "@color.primary-100",
					color: "@color.primary-700",
					"&:dark": {
						background: "@color.primary-800",
						color: "@color.primary-400",
					},
				},
			},
			// Light (fixed light appearance across modes)
			{
				match: { color: "light" as const, variant: "solid" as const },
				css: {
					background: "@color.white",
					color: "@color.text",
					"&:dark": {
						background: "@color.white",
						color: "@color.text-inverted",
					},
				},
			},
			{
				match: { color: "light" as const, variant: "soft" as const },
				css: {
					background: "@color.gray-100",
					color: "@color.gray-700",
					"&:dark": {
						background: "@color.gray-100",
						color: "@color.gray-700",
					},
				},
			},
			// Dark (fixed dark appearance across modes)
			{
				match: { color: "dark" as const, variant: "solid" as const },
				css: {
					background: "@color.gray-900",
					color: "@color.white",
					"&:dark": {
						background: "@color.gray-900",
						color: "@color.white",
					},
				},
			},
			{
				match: { color: "dark" as const, variant: "soft" as const },
				css: {
					background: "@color.gray-800",
					color: "@color.gray-300",
					"&:dark": {
						background: "@color.gray-800",
						color: "@color.gray-300",
					},
				},
			},
			// Neutral (adaptive — light in light mode, dark in dark mode)
			{
				match: { color: "neutral" as const, variant: "solid" as const },
				css: {
					background: "@color.gray-500",
					color: "@color.white",
					"&:dark": {
						background: "@color.gray-600",
						color: "@color.white",
					},
				},
			},
			{
				match: { color: "neutral" as const, variant: "soft" as const },
				css: {
					background: "@color.gray-100",
					color: "@color.gray-700",
					"&:dark": {
						background: "@color.gray-800",
						color: "@color.gray-300",
					},
				},
			},
		],
		defaultVariants: {
			color: "neutral",
			variant: "soft",
			size: "md",
			shape: "circle",
		},
	},
	(s) => {
		const { keyframes, selector } = s;

		// Clip the avatar image to the avatar shape and cover the box.
		selector(".avatar > img", {
			width: "100%",
			height: "100%",
			objectFit: "cover",
			borderRadius: "inherit",
		});

		// Initials show as the app gave them, never in capitals the recipe added.
		selector(`.avatar > ${FALLBACK}`, {
			textTransform: "none",
			letterSpacing: "normal",
			whiteSpace: "nowrap",
			animation: "avatar-wait 0s backwards",
		});
		selector('.avatar > [data-slot="icon"]', {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			width: "60%",
			height: "60%",
		});
		selector('.avatar > [data-slot="icon"] > svg', {
			width: "100%",
			height: "100%",
		});

		// The photo lies over the initials. With a set width and height, Chrome draws
		// its broken image icon on a photo that fails, even with an empty `alt`, so
		// the size comes from the limits alone.
		selector(".avatar:has(> [data-slot]) > img", {
			position: "absolute",
			inset: "0",
			width: "auto",
			height: "auto",
			minWidth: "100%",
			maxWidth: "100%",
			minHeight: "100%",
			maxHeight: "100%",
			margin: "0",
		});
		// Firefox and Safari draw a frame on a failed photo whatever its size. With
		// `display: none`, a lazy photo that takes its place would never load.
		selector('.avatar[data-image="failed"] > img', {
			visibility: "hidden",
		});
		// So the initials don't show through a photo with transparent parts, like a logo.
		selector(`.avatar[data-image="loaded"] > ${FALLBACK}`, {
			visibility: "hidden",
		});

		// Beside a photo that's still loading, the initials wait a moment, so they
		// don't flash before one that loads quickly. The animation is always there and
		// only its delay changes, so they never wait again once they've shown.
		keyframes("avatar-wait", {
			from: { visibility: "hidden" },
		});
		selector(`.avatar:has(> img):not([data-image]) > ${FALLBACK}`, {
			animationDelay: FALLBACK_WAIT,
		});

		// The status's dot. Its padding is the ring, so the dot itself sits in the end corner.
		selector('.avatar > [data-slot="status"]', {
			position: "absolute",
			insetBlockEnd: `-${STATUS_RING}`,
			insetInlineEnd: `-${STATUS_RING}`,
			display: "flex",
			boxSizing: "content-box",
			width: avatarStatusSizes.md,
			height: avatarStatusSizes.md,
			padding: STATUS_RING,
			borderRadius: "50%",
			background: "@color.background",
		});
		selector('.avatar > [data-slot="status"] > svg', {
			width: "100%",
			height: "100%",
		});
		for (const [size, dot] of Object.entries(avatarStatusSizes)) {
			selector(`.avatar[data-size="${size}"] > [data-slot="status"]`, {
				width: dot,
				height: dot,
			});
		}
		for (const [status, color] of Object.entries(avatarStatusColors)) {
			selector(`.avatar[data-status="${status}"] > [data-slot="status"]`, {
				color: color.light,
				[DARK]: {
					color: color.dark,
				},
			});
		}

		// Forced colors mode drops the background, so a border marks the avatar's edge.
		// The dot's shape is an SVG in the text color, which the mode keeps.
		selector(".avatar:has(> [data-slot])", {
			"@media (forced-colors: active)": {
				boxSizing: "border-box",
				border: "1px solid CanvasText",
			},
		});
	},
);
