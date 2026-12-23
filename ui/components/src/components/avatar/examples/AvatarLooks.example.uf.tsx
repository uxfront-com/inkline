import "virtual:styleframe.css";
import IAvatar from "../styled/IAvatar.uf.tsx";

const colors = ["neutral", "primary", "light", "dark"] as const;
const variants = ["soft", "solid"] as const;
const shapes = ["circle", "square"] as const;

const looks = shapes.flatMap((shape) =>
	variants.flatMap((variant) => colors.map((color) => ({ shape, variant, color }))),
);

/**
 * The four colors, soft then solid, as people in circles and as teams in squares.
 *
 * @category Components/Data Display/Avatar
 */
export default function AvatarLooks() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(4,max-content)] _justify-content:center _gap:md">
			{looks.map((look) => (
				<IAvatar
					key={`${look.shape} ${look.variant} ${look.color}`}
					color={look.color}
					variant={look.variant}
					shape={look.shape}
					alt={look.shape === "circle" ? "Ada Lovelace" : "Design Systems"}
					initials={look.shape === "circle" ? "AL" : "DS"}
				/>
			))}
		</div>
	);
}
