import "virtual:styleframe.css";
import "./TagRestyle.css";
import ITag from "../styled/ITag.uf.tsx";

/**
 * The remove button restyled by a class that sets its token, with an icon of its own in the `remove` slot. The button keeps its name.
 *
 * @category Components/Data Display/Tag
 */
export default function TagRestyleRemove() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs">
			<ITag class="restyle-remove" label="Bug" removable={true}>
				{{
					remove: () => (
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
							<circle cx="12" cy="12" r="10" />
							<path d="m15 9-6 6" />
							<path d="m9 9 6 6" />
						</svg>
					),
				}}
			</ITag>
			<ITag class="restyle-remove" label="Feature" removable={true}>
				{{
					remove: () => (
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
							<circle cx="12" cy="12" r="10" />
							<path d="m15 9-6 6" />
							<path d="m9 9 6 6" />
						</svg>
					),
				}}
			</ITag>
		</div>
	);
}
