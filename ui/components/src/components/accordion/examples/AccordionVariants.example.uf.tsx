import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * The two variants: `solid`, with a surface and a border, and `ghost`, with only the dividers.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionVariants() {
	const solidOpen = ref(true);
	const ghostOpen = ref(true);

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:md _width:[100%]">
			<IAccordion variant="solid" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={solidOpen.value}>
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
			<IAccordion variant="ghost" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={ghostOpen.value}>
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
		</div>
	);
}
