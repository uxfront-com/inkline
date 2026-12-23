import "virtual:styleframe.css";
import IProgress from "../styled/IProgress.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * The five sizes, each with its name.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressSizes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			{sizes.map((size) => (
				<div key={size} class="_display:flex _align-items:center _gap:sm">
					<span id={`sizes-${size}`} class="_flex-shrink:[0] _width:[2rem]">
						{size}
					</span>
					<IProgress ariaLabelledby={`sizes-${size}`} size={size} value={60} />
				</div>
			))}
		</div>
	);
}
