import "virtual:styleframe.css";
import "./TagGroupRestyle.css";
import ITagGroup from "../styled/ITagGroup.uf.tsx";

/**
 * The empty state restyled by a class that sets its tokens, in the text's full color at a larger
 * size, with its own words in the `empty` slot.
 *
 * @category Components/Data Display/Tag Group
 */
export default function TagGroupRestyleEmpty() {
	return (
		<div class="_width:[100%] _max-width:[14rem] _margin-inline:[auto]">
			<ITagGroup class="restyle-empty" label="Labels" tags={[]}>
				{{
					empty: () => <>No labels yet. Add one from the menu.</>,
				}}
			</ITagGroup>
		</div>
	);
}
