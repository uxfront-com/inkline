import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * A `primary` link, and a `neutral` one, which takes the color of the small print around it.
 *
 * @category Components/Navigation/Link
 */
export default function LinkColors() {
	return (
		<div class="_display:flex _justify-content:center">
			<div class="_display:flex _flex-direction:column _gap:sm">
				<p class="_margin:[0] _font-size:sm _color:text">
					Read <ILink label="how billing works" href="#how-billing-works" /> before you upgrade.
				</p>
				<p class="_margin:[0] _font-size:xs _color:text-weak">
					By upgrading, you agree to the{" "}
					<ILink color="neutral" label="terms of service" href="#terms-of-service" />.
				</p>
			</div>
		</div>
	);
}
