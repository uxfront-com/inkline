import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * An `inline` link in a sentence, underlined, and `standalone` ones in a list of links, where the
 * place shows what they are.
 *
 * @category Components/Navigation/Link
 */
export default function LinkVariants() {
	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:xl _font-size:sm _color:text">
			<p class="_margin:[0] _max-width:[14rem]">
				Your plan renews in March. Read{" "}
				<ILink label="how billing works" href="#how-billing-works" /> before you change it.
			</p>
			<nav aria-label="Billing">
				<ul class="_display:flex _flex-direction:column _align-items:[flex-start] _margin:[0] _padding:[0] _list-style-type:none">
					<li>
						<ILink variant="standalone" label="Invoices" href="#invoices" />
					</li>
					<li>
						<ILink variant="standalone" label="Payment methods" href="#payment-methods" />
					</li>
					<li>
						<ILink variant="standalone" label="Tax details" href="#tax-details" />
					</li>
				</ul>
			</nav>
		</div>
	);
}
