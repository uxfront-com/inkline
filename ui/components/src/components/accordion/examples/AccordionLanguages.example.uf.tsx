import "virtual:styleframe.css";
import IAccordion from "../styled/IAccordion.uf.tsx";
import IAccordionItem from "../styled/IAccordionItem.uf.tsx";

/**
 * A long German heading that wraps, and Arabic, a right-to-left language, which mirrors the accordion.
 *
 * @category Components/Navigation/Accordion
 */
export default function AccordionLanguages() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(14rem,100%),1fr))] _align-items:start _gap:md _width:[100%] _max-width:[36rem] _margin-inline:[auto]">
			<IAccordion lang="de">
				<IAccordionItem heading="Wie funktioniert die Rücksendung von Haushaltsgroßgeräten innerhalb der Widerrufsfrist?">
					Wir holen das Gerät kostenlos bei Ihnen ab.
				</IAccordionItem>
				<IAccordionItem heading="Wie kann ich bezahlen?">
					Mit Karte oder per Überweisung.
				</IAccordionItem>
			</IAccordion>
			<IAccordion dir="rtl" lang="ar">
				<IAccordionItem heading="كم يستغرق التوصيل؟">من يومين إلى أربعة أيام عمل.</IAccordionItem>
				<IAccordionItem heading="هل يمكنني إرجاع منتج؟">نعم، خلال 30 يومًا.</IAccordionItem>
			</IAccordion>
		</div>
	);
}
