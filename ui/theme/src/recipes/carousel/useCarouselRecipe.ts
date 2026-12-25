import { createUseRecipe } from "@styleframe/theme";

import { carouselPalettes, carouselSizes, onLight } from "./carouselLook";
import type { CarouselSize } from "./carouselLook";

/** A dark theme around the carousel, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The size a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";
const COARSE = "@media (any-pointer: coarse)";
const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";

/** What each size sets, by the tokens' names without `carousel.`. */
const sizeTokens: Record<CarouselSize, Record<string, string>> = {
	sm: {
		"control.size": "2rem",
		"icon.size": "0.875rem",
		"count.font-size": "@font-size.xs",
		"count.min-width": "4.5rem",
	},
	md: {
		"control.size": "2.25rem",
		"icon.size": "1rem",
		"count.font-size": "@font-size.sm",
		"count.min-width": "4.5rem",
	},
	lg: {
		"control.size": "2.75rem",
		"icon.size": "1.25rem",
		"count.font-size": "@font-size.md",
		"count.min-width": "5rem",
	},
};

/**
 * Carousel root recipe — a list of slides that scrolls sideways and snaps, with a
 * count and two buttons in a header above it.
 *
 * It styles the parts inside it by the `data-slot` `ICarousel` renders: the
 * `header` with its `heading` and its `controls`, which hold the `count`, the
 * `previous` and the `next` button, and then the `list` with each `slide`. It also
 * holds what makes the list scroll and snap, which the browser does with no script.
 * `size` is the buttons' and the count's, and `color` says which surface they're on.
 *
 * The look goes through the Open Components Carousel's 14 tokens, from
 * `--carousel--gap` to `--carousel--count--min-width`, and two more:
 * `--carousel--control--color` and `--carousel--control--active--background`. Each is
 * set at zero specificity, so one class of yours that sets one wins.
 * `--carousel--slide--width` is how wide each slide is.
 *
 * Those selectors use `:has()`, `:dir()` and media queries, which are raw CSS rather
 * than registered modifiers, so they're declared in the `setup` callback.
 */
export const useCarouselRecipe = createUseRecipe(
	"carousel",
	{
		base: {
			boxSizing: "border-box",
			// No wider than its box, inside a grid or a flex row too.
			minWidth: "0",
			maxWidth: "100%",
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			size: {
				sm: {},
				md: {},
				lg: {},
			},
		},
		compoundVariants: [
			...carouselPalettes.map(({ color }) => ({ match: { color }, className: `-color-${color}` })),
			...carouselSizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		],
		defaultVariants: {
			color: "neutral",
			size: "md",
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
			...sizeTokens.md,
			...onLight,
			// Between the header and the slides.
			gap: "0.75rem",
			// Narrower than the list, so the edge of the next slide shows that there's more.
			"slide.width": "85%",
			"slide.gap": "1rem",
			// Room for the focus rings inside the slides, which the list would cut off.
			"list.padding": "0.25rem",
			"list.radius": "@border-radius.md",
			"control.radius": "@border-radius.md",
			"control.disabled.opacity": "0.5",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`carousel.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `carousel.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useCarouselRecipe: no \`carousel.${name}\` token to set.`);
					}
					variable(token, value);
				}
			});

		// Every token on every Carousel, so one inside another's slide starts from its own.
		set(".carousel", defaults);
		set(".carousel.-size-sm", sizeTokens.sm);
		set(".carousel.-size-lg", sizeTokens.lg);
		for (const { color, light, dark } of carouselPalettes) {
			set(`.carousel.-color-${color}`, light);
			set(`${DARK} .carousel.-color-${color}`, dark);
		}
		// With a touch screen, or any other coarse pointer, the buttons are as large as a fingertip.
		selector(":where(.carousel.-size-sm, .carousel.-size-md)", {
			[COARSE]: { "--carousel--control--size": MIN_TOUCH_TARGET },
		});
		selector(":where(.carousel)", {
			[MORE_CONTRAST]: {
				"--carousel--control--border-color": "var(--carousel--control--color)",
				"--carousel--count--color": "var(--carousel--control--color)",
			},
		});

		const header = '.carousel > [data-slot="header"]';
		const controls = `${header} > [data-slot="controls"]`;
		const button = `${controls} > button`;
		const list = '.carousel > [data-slot="list"]';
		const off = '[aria-disabled="true"]';

		// The header keeps the buttons' height and width before they're there, so nothing moves as the
		// script starts. The heading keeps some room too, or large text on a phone leaves it a letter a line.
		selector(header, {
			display: "grid",
			gridTemplateColumns:
				"minmax(min(40%, 2.75rem), 1fr) minmax(min(50%, 2 * @carousel.control.size + @carousel.count.min-width + 1rem), auto)",
			alignItems: "center",
			columnGap: "1rem",
			minHeight: "@carousel.control.size",
			marginBlockEnd: "@carousel.gap",
		});
		selector(`${header} > [data-slot="heading"]`, {
			gridColumn: "1",
			minWidth: "0",
			overflowWrap: "break-word",
		});
		selector(controls, {
			gridColumn: "2",
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			justifyContent: "flex-end",
			gap: "0.5rem",
		});
		selector(`${controls} > [data-slot="count"]`, {
			color: "@carousel.count.color",
			fontSize: "@carousel.count.font-size",
			fontVariantNumeric: "tabular-nums",
			lineHeight: "@line-height.tight",
		});

		selector(button, {
			display: "inline-flex",
			flex: "none",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			width: "@carousel.control.size",
			height: "@carousel.control.size",
			margin: "0",
			padding: "0",
			border: "1px solid @carousel.control.border-color",
			borderRadius: "@carousel.control.radius",
			background: "transparent",
			color: "@carousel.control.color",
			cursor: "pointer",
			// No delay or double-tap zoom on a tap.
			touchAction: "manipulation",
		});
		selector(`${button} > svg`, {
			flex: "none",
			width: "@carousel.icon.size",
			height: "@carousel.icon.size",
		});
		// The root's direction, since Chrome misses the buttons' own: they come once the script starts, and
		// it doesn't look at `:dir()` again for an element that joins the page in cloned markup.
		selector(`${button.replace(".carousel", ".carousel:dir(rtl)")} > svg`, { scale: "-1 1" });
		selector(`${button}:not(${off}):hover`, {
			"@media (hover: hover)": { backgroundColor: "@carousel.control.hover.background" },
		});
		selector(`${button}:not(${off}):active`, {
			backgroundColor: "@carousel.control.active.background",
		});
		// Dashed too, so it never rests on the color alone.
		selector(`${button}${off}`, {
			borderStyle: "dashed",
			opacity: "@carousel.control.disabled.opacity",
			cursor: "default",
		});
		selector(`${button}:focus-visible`, {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
			// The ring keeps its contrast at an end, where the button is faded.
			opacity: "1",
		});

		// The browser scrolls the list and snaps to a slide, with no script.
		selector(list, {
			display: "flex",
			gap: "@carousel.slide.gap",
			margin: "0",
			padding: "@carousel.list.padding",
			scrollPadding: "@carousel.list.padding",
			borderRadius: "@carousel.list.radius",
			listStyle: "none",
			overflowX: "auto",
			// A swipe past the end stays here, and never takes people back a page.
			overscrollBehaviorX: "contain",
			scrollSnapType: "x mandatory",
			scrollbarWidth: "thin",
		});
		selector(`${list}:focus-visible`, {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "0",
		});
		selector(`${list} > [data-slot="slide"]`, {
			flex: "0 0 @carousel.slide.width",
			boxSizing: "border-box",
			minWidth: "0",
			// Never wider than the list, so each slide fits a 320px screen.
			maxWidth: "100%",
			margin: "0",
			overflowWrap: "break-word",
			scrollSnapAlign: "start",
		});
		// Before the script, and on a page with none. A link in a cut-off slide can have focus and stay
		// half hidden, so its slide becomes the only place to snap to. Once the buttons are there, the
		// script brings it in, and this has to stop, or a swipe would snap back to the slide with focus.
		selector(
			`.carousel:not(:has(> [data-slot="header"] > [data-slot="controls"])) > [data-slot="list"]:has(> li :focus-visible) > li:not(:has(:focus-visible))`,
			{ scrollSnapAlign: "none" },
		);

		// Forced colors mode swaps in the system's colors, so the states that rest on one name theirs.
		selector(button, {
			[FORCED_COLORS]: { borderColor: "ButtonBorder", color: "ButtonText" },
		});
		selector(`${button}${off}`, {
			[FORCED_COLORS]: { borderColor: "GrayText", color: "GrayText", opacity: "1" },
		});
		selector(`${button}:focus-visible, ${list}:focus-visible`, {
			[FORCED_COLORS]: { outlineColor: "Highlight" },
		});
	},
);
