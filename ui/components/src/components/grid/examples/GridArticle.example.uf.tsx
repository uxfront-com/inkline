import "virtual:styleframe.css";
import { containerRecipe } from "virtual:styleframe";

/** A drawing wider than the article, which shrinks to fit. It only decorates, so its `alt` is empty. */
const ENGINE =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22960%22%20height%3D%22360%22%20viewBox%3D%220%200%20160%2060%22%3E%3Crect%20width%3D%22160%22%20height%3D%2260%22%20fill%3D%22oklch(90%25%200.05%20275)%22%2F%3E%3Ccircle%20cx%3D%22116%22%20cy%3D%2224%22%20r%3D%2214%22%20fill%3D%22oklch(72%25%200.12%20275)%22%2F%3E%3Cpath%20d%3D%22M0%2060%20L52%2024%20L88%2046%20L110%2036%20L160%2060%20Z%22%20fill%3D%22oklch(55%25%200.14%20275)%22%2F%3E%3C%2Fsvg%3E";

/**
 * An article at a comfortable reading width, with lines of 80 characters at most.
 *
 * @category Components/Layout/Grid
 */
export default function GridArticle() {
	return (
		<article class={containerRecipe({ size: "prose" })}>
			<h2>Notes on the Analytical Engine</h2>
			<p>
				In 1842, Luigi Menabrea wrote about a machine that nobody had built. Ada Lovelace translated
				his paper from French, and added notes of her own that ran to three times its length.
			</p>
			<p>
				<img src={ENGINE} alt="" width="960" height="360" />
			</p>
			<p>
				The last one, Note G, lists the steps the machine would take to work out Bernoulli numbers,
				one operation to a line. She saw that it could work on more than numbers, as long as someone
				could write down the rules, and gave music as the example.
			</p>
		</article>
	);
}
