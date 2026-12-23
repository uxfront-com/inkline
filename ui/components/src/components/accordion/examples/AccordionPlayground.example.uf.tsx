import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * Three sections, all of them closed, and the first holds a link. People can open several at once.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionPlayground() {
	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<IAccordion class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?">
					Two to four working days. <a href="#orders">Track your order</a>
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">
					Yes, within 30 days, as long as it's unused.
				</IAccordionItem>
				<IAccordionItem heading="How can I pay?">By card or by bank transfer.</IAccordionItem>
			</IAccordion>
		</div>
	);
}
