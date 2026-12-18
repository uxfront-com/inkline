import "virtual:styleframe.css";
import "./TagRestyle.css";
import ITag from "../styled/ITag.uf.tsx";

/**
 * The container restyled by a class that sets its tokens: a rounder tag in the primary color.
 *
 * @category Components/Data Display/Tag
 */
export default function TagRestyleRoot() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs">
			<ITag class="restyle-root" label="Bug" removable={true} />
			<ITag class="restyle-root" label="Feature" removable={true} />
		</div>
	);
}
