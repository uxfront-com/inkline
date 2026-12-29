import "virtual:styleframe.css";
import { gridRecipe } from "virtual:styleframe";

import ICard from "../../card/styled/ICard.uf.tsx";

/**
 * The same list in German, with its long words, and in Arabic, which starts on the right.
 *
 * @category Components/Layout/Grid
 */
export default function GridLanguages() {
	return (
		<div class="_width:full">
			<div class={gridRecipe({ columns: "2", columnWidth: "lg", gap: "lg" })}>
				<ul role="list" lang="de" aria-label="Projekte" class={gridRecipe({})}>
					<li class="_display:flex">
						<ICard class="_width:full" heading="Differenzmaschine" href="#de-difference-engine">
							<p>Berechnet Zahlentabellen.</p>
						</ICard>
					</li>
					<li class="_display:flex">
						<ICard class="_width:full" heading="Lochkartenwebstuhl" href="#de-loom">
							<p>Webt das Muster auf den Karten.</p>
						</ICard>
					</li>
					<li class="_display:flex">
						<ICard class="_width:full" heading="Gezeitenrechenmaschine" href="#de-tide-predictor">
							<p>Sagt Ebbe und Flut voraus.</p>
						</ICard>
					</li>
				</ul>
				<ul role="list" lang="ar" dir="rtl" aria-label="المشاريع" class={gridRecipe({})}>
					<li class="_display:flex">
						<ICard class="_width:full" heading="محرك الفروق" href="#ar-difference-engine">
							<p>يحسب جداول الأعداد.</p>
						</ICard>
					</li>
					<li class="_display:flex">
						<ICard class="_width:full" heading="نول جاكار" href="#ar-loom">
							<p>ينسج النقش المرسوم على البطاقات.</p>
						</ICard>
					</li>
					<li class="_display:flex">
						<ICard class="_width:full" heading="حاسبة المد والجزر" href="#ar-tide-predictor">
							<p>تتوقع المد والجزر.</p>
						</ICard>
					</li>
				</ul>
			</div>
		</div>
	);
}
