import "virtual:styleframe.css";
import "./AccordionRestyle.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * An accordion restyled by one class that sets its tokens: roomier headers and stronger dividers.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionRestyle() {
	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<IAccordion class="restyle-accordion _width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?">
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
		</div>
	);
}
