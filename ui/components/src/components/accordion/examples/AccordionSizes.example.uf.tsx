import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * The three sizes: `sm`, `md` and `lg`.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionSizes() {
	const smallOpen = ref(true);
	const mediumOpen = ref(true);
	const largeOpen = ref(true);

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:md _width:[100%]">
			<IAccordion size="sm" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={smallOpen.value}>
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
			<IAccordion size="md" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={mediumOpen.value}>
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
			<IAccordion size="lg" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={largeOpen.value}>
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
		</div>
	);
}
