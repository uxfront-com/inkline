import "virtual:styleframe.css";
import IProgress from "../styled/IProgress.uf.tsx";

const colors = [
	"primary",
	"secondary",
	"success",
	"info",
	"warning",
	"error",
	"neutral",
	"light",
	"dark",
] as const;

/**
 * The nine colors, each with its name.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressColors() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			{colors.map((color) => (
				<div key={color} class="_display:flex _align-items:center _gap:sm">
					<span id={`colors-${color}`} class="_flex-shrink:[0] _width:[5rem]">
						{color}
					</span>
					<IProgress ariaLabelledby={`colors-${color}`} color={color} value={60} />
				</div>
			))}
		</div>
	);
}
