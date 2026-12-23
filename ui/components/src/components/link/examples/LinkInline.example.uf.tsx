import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * Links in a paragraph narrow enough that the second one wraps with its sentence.
 *
 * @category Components/Navigation/Link
 */
export default function LinkInline() {
	return (
		<div class="_display:flex _justify-content:center">
			<p class="_margin:[0] _max-width:[20rem] _font-size:sm _color:text">
				We email you a receipt after every payment. You can change the address in your{" "}
				<ILink label="notification settings" href="#notification-settings" />, and read{" "}
				<ILink label="how long we keep your billing details" href="#billing-details" /> before you
				add a card.
			</p>
		</div>
	);
}
