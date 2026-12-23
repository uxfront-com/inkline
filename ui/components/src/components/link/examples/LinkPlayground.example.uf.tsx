import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * One link in a sentence, with every prop but its text and its address left to its default.
 *
 * @category Components/Navigation/Link
 */
export default function LinkPlayground() {
	return (
		<div class="_display:flex _justify-content:center">
			<p class="_margin:[0] _font-size:sm _color:text">
				You'll find it under <ILink label="Invoices" href="#invoices" />.
			</p>
		</div>
	);
}
