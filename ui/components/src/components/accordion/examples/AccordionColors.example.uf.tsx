import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * The three colors: `neutral`, which follows the theme, `light` and `dark`, which stay as they are.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionColors() {
	const neutralOpen = ref(true);
	const lightOpen = ref(true);
	const darkOpen = ref(true);

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:md _width:[100%]">
			<IAccordion color="neutral" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={neutralOpen.value}>
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
			<IAccordion color="light" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={lightOpen.value}>
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
			<IAccordion color="dark" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="How long does delivery take?" v-model:open={darkOpen.value}>
					Two to four working days.
				</IAccordionItem>
				<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
			</IAccordion>
		</div>
	);
}
