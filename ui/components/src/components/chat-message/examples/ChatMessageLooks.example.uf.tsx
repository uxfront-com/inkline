import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";

const SIZES = [
	{ size: "sm", avatar: "xs" },
	{ size: "md", avatar: "sm" },
	{ size: "lg", avatar: "md" },
] as const;
const COLORS = ["neutral", "light", "dark"] as const;
const VARIANTS = ["solid", "outline", "soft", "subtle", "ghost"] as const;

/**
 * The three sizes, each on both sides with the Avatar that fits, then each color in every variant.
 * `light` and `dark` keep their color in both themes, and `neutral` follows the theme.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessageLooks() {
	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:[100%] _max-width:[40rem] _margin-inline:[auto]">
			{SIZES.map((look) => (
				<div key={look.size} class="_display:flex _flex-direction:column _gap:sm">
					<IChatMessage size={look.size} author="Ada" time="10:41">
						{{
							avatar: () => <IAvatar size={look.avatar} initials="A" />,
							default: () => <p>{`This is the ${look.size} size.`}</p>,
						}}
					</IChatMessage>
					<IChatMessage size={look.size} side="end" author="You" time="10:42">
						{{
							avatar: () => <IAvatar size={look.avatar} initials="Y" />,
							default: () => "And this is it on the end side.",
						}}
					</IChatMessage>
				</div>
			))}
			{COLORS.map((color) => (
				<div key={color} class="_display:flex _flex-direction:column _gap:sm">
					{VARIANTS.map((variant) => (
						<IChatMessage key={variant} color={color} variant={variant} author="Ada">
							{`The ${color} color, ${variant}`}
						</IChatMessage>
					))}
				</div>
			))}
		</div>
	);
}
