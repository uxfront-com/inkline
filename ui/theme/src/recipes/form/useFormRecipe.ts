import { createUseRecipe } from "@styleframe/theme";

/** The space between the summary, the fields and the buttons at each size. */
const gaps = { sm: "1rem", md: "1.5rem", lg: "2rem" };
const sizes = ["sm", "md", "lg"] as const;

/**
 * The Form's summary, and not another component's `summary`, like the Stepper's. It isn't a child
 * selector, since Angular puts a host element around it.
 */
const SUMMARY = '.form [data-slot="summary"][role="group"]';

/** An element Angular renders around a component, and nothing of the page's. */
const HOST = ':not([class])[style*="contents"]';

/**
 * Form recipe: the column that holds the summary, the fields, the buttons and the status message. Its
 * one axis is `size` (`sm`, `md`, `lg`), which sets only the space between them, since the controls
 * have sizes of their own. The summary is an Alert and takes its look from the Alert's recipe. This one
 * adds the list and makes each link in it a target of its own.
 *
 * The space is the standard's `--form--gap` token. It's set on `:where(.form)`, and each size's on a
 * `:where()` of its own, at zero specificity, so a single class of yours that sets it wins.
 */
export const useFormRecipe = createUseRecipe(
	"form",
	{
		base: {},
		variants: {
			size: {
				sm: {},
				md: {},
				lg: {},
			},
		},
		compoundVariants: sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		defaultVariants: {
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		const gap = variable("form.gap", gaps.md, { default: true });
		const set = (target: string, value: string) =>
			selector(`:where(${target})`, ({ variable }) => {
				variable(gap, value);
			});

		set(".form", gaps.md);
		// `md` is the default.
		set(".form.-size-sm", gaps.sm);
		set(".form.-size-lg", gaps.lg);

		selector(".form", {
			// Holds the status message while it's empty.
			position: "relative",
			display: "flex",
			flexDirection: "column",
			gap: "@form.gap",
			boxSizing: "border-box",
			// In a grid or a flex row, it gets narrower than its fields, rather than overflow.
			minWidth: "0",
			margin: "0",
		});
		// A button keeps its own width, and the fields fill the form's. Angular puts two host
		// elements with `display: contents` around it, IButton's and IButtonBase's, which have no class.
		selector(`:where(.form) > .button, :where(.form > ${HOST} > ${HOST}) > .button`, {
			alignSelf: "flex-start",
		});

		selector(`${SUMMARY} ul`, {
			margin: "0",
			padding: "0",
			paddingInlineStart: "1.25rem",
			listStyle: "disc",
		});
		selector(`${SUMMARY} li > a`, {
			// With its line, 24px tall or more, so each link is a target of its own.
			display: "inline-block",
			// Keeps the bullet beside the first line of a link that wraps.
			verticalAlign: "top",
			paddingBlock: "0.125rem",
			borderRadius: "@border-radius.sm",
		});

		selector('.form > [data-slot="status"]', {
			margin: "0",
			color: "@color.text",
			fontSize: "@font-size.sm",
			lineHeight: "@line-height.normal",
			overflowWrap: "anywhere",
			// Out of the flow, so it leaves no gap. Hidden, screen readers wouldn't hear its text arrive.
			"&:empty": {
				position: "absolute",
			},
		});
	},
);
