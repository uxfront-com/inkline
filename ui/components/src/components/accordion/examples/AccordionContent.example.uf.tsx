import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * What a section can hold: text, links, a list and a heading one level below the section's own.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionContent() {
	const open = ref(true);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<IAccordion class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="Returns" v-model:open={open.value}>
					<p>You can return anything unused within 30 days.</p>
					<h4 class="_font-size:sm">What to send back</h4>
					<ul>
						<li>The item, in its box</li>
						<li>The charger and the cables</li>
						<li>The return label from your email</li>
					</ul>
					<p>
						<a href="#returns">Start a return</a>
					</p>
				</IAccordionItem>
				<IAccordionItem heading="Repairs">
					<p>
						We repair what we make. <a href="#repairs">Ask for a repair</a>
					</p>
				</IAccordionItem>
			</IAccordion>
		</div>
	);
}
