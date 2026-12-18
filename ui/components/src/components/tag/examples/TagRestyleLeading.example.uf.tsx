import "virtual:styleframe.css";
import "./TagRestyle.css";
import ITag from "../styled/ITag.uf.tsx";

/**
 * The leading icon restyled by a class that sets its tokens: a smaller icon, further from the label.
 *
 * @category Components/Data Display/Tag
 */
export default function TagRestyleLeading() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs">
			<ITag class="restyle-leading" label="Bug" removable={true}>
				{{
					leading: () => (
						<svg
							viewBox="0 0 24 24"
							width="1em"
							height="1em"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
							<circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
						</svg>
					),
				}}
			</ITag>
			<ITag class="restyle-leading" label="Feature" removable={true}>
				{{
					leading: () => (
						<svg
							viewBox="0 0 24 24"
							width="1em"
							height="1em"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
							<circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
						</svg>
					),
				}}
			</ITag>
		</div>
	);
}
