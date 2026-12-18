import "virtual:styleframe.css";
import ITag from "../styled/ITag.uf.tsx";

const topics = ["Accessibility", "Design tokens", "Forms"];

/**
 * A post's topics, each a link to the posts on that topic. A link tag has a border, so it looks
 * different from a plain one by more than its color.
 *
 * @category Components/Data Display/Tag
 */
export default function TagLink() {
	return (
		<p class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs _margin:[0] _font-size:sm">
			<span class="_color:text-weak">Topics:</span>
			{topics.map((topic) => (
				<ITag
					key={topic}
					label={topic}
					href={`#topics-${topic.toLowerCase().replace(" ", "-")}`}
				/>
			))}
		</p>
	);
}
