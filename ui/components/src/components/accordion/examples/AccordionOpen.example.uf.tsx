import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * An accordion whose first section is open from the start, with `open` bound.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionOpen() {
	const open = ref(true);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<IAccordion class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={open.value}>
					Two to four working days. We'll email you a link to follow it.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">
					Yes, within 30 days, as long as it's unused.
				</IAccordionItem>
				<IAccordionItem heading="How can I pay?">By card or by bank transfer.</IAccordionItem>
			</IAccordion>
		</div>
	);
}
