import { createUseRecipe } from "@styleframe/theme";

import { chatMessageBubbles } from "./chatMessageBubbles";

/**
 * Chat message content recipe — the bubble itself. Owns the
 * color × variant compound matrix (12 entries: 3 colors × 4 visual variants).
 * The ghost variant strips bubble chrome (transparent bg, no border, no
 * padding) — used for assistant turns that should read as inline prose.
 */
export const useChatMessageContentRecipe = createUseRecipe("chat-message-content", {
	base: {
		borderWidth: "@border-width.thin",
		borderStyle: "@border-style.solid",
		borderColor: "transparent",
		borderRadius: "@border-radius.md",
		background: "transparent",
		lineHeight: "@line-height.normal",
	},
	variants: {
		color: {
			light: {},
			dark: {},
			neutral: {},
		},
		side: {
			start: {},
			end: { alignSelf: "flex-end" },
		},
		size: {
			sm: {
				paddingTop: "@0.5",
				paddingBottom: "@0.5",
				paddingLeft: "@0.75",
				paddingRight: "@0.75",
				borderRadius: "@border-radius.sm",
			},
			md: {
				paddingTop: "@0.75",
				paddingBottom: "@0.75",
				paddingLeft: "@1",
				paddingRight: "@1",
				borderRadius: "@border-radius.md",
			},
			lg: {
				paddingTop: "@1",
				paddingBottom: "@1",
				paddingLeft: "@1.25",
				paddingRight: "@1.25",
				borderRadius: "@border-radius.lg",
			},
		},
		variant: {
			solid: {},
			outline: {},
			soft: {},
			subtle: {},
			ghost: {
				background: "transparent",
				borderColor: "transparent",
				paddingTop: "0",
				paddingBottom: "0",
				paddingLeft: "0",
				paddingRight: "0",
				borderRadius: "0",
			},
		},
	},
	compoundVariants: chatMessageBubbles,
	defaultVariants: {
		color: "neutral",
		size: "md",
		variant: "subtle",
		side: "start",
	},
});
