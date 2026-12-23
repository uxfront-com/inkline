import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * One section open at a time, with a `name`. The first is long, so opening one below it moves the
 * page, and the header people pressed stays on screen.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionSingle() {
	const open = ref(true);

	return (
		<div class="_display:flex _justify-content:center _width:[100%]">
			<IAccordion name="warranty" class="_width:[100%] _max-width:[28rem]">
				<IAccordionItem heading="What does the warranty cover?" v-model:open={open.value}>
					<p>
						The warranty covers faults in the materials and in how we built it, for two years from
						the day it was delivered. If a part fails in normal use, we repair it. If we can't, we
						replace it with the same model, or with the closest one we still make.
					</p>
					<p>
						It covers the motor, the battery, the frame, the display and the charger. The battery
						counts as faulty when it holds less than 70% of its first charge within those two years.
					</p>
					<p>
						It doesn't cover parts that wear out, like tires, brake pads and grips, or damage from a
						fall, from water inside the display or from a charger we didn't make.
					</p>
					<p>
						A repair doesn't start the two years again. A part we replace has a warranty of its own,
						for six months or until the first one ends, whichever is later.
					</p>
				</IAccordionItem>
				<IAccordionItem heading="How do I ask for a repair?">
					Send us your order number and a photo of the fault. We answer within one working day.
				</IAccordionItem>
				<IAccordionItem heading="Who pays for shipping?">
					We do, both ways, for every repair the warranty covers.
				</IAccordionItem>
			</IAccordion>
		</div>
	);
}
