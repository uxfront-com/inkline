import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IStepper from "../styled/IStepper.uf.tsx";
import type { StepperLabels, StepperStep } from "../types.ts";

const german: Array<StepperStep> = [
	{ value: "cart", label: "Warenkorb", status: "done" },
	{ value: "address", label: "Rechnungsadresse", status: "error" },
	{ value: "delivery", label: "Versandbenachrichtigungen", reachable: true },
	{ value: "payment", label: "Zahlungsinformationen" },
];
const germanLabels: StepperLabels = {
	current: "aktueller Schritt",
	done: "erledigt",
	todo: "noch offen",
	error: "bitte korrigieren",
	optional: "optional",
	summary: "Schritt {step} von {steps}",
};

const arabic: Array<StepperStep> = [
	{ value: "cart", label: "السلة", status: "done" },
	{ value: "address", label: "العنوان", status: "error" },
	{ value: "delivery", label: "التوصيل", reachable: true },
	{ value: "payment", label: "الدفع" },
];
const arabicLabels: StepperLabels = {
	current: "الخطوة الحالية",
	done: "مكتملة",
	todo: "لم تكتمل بعد",
	error: "تحتاج إلى تصحيح",
	optional: "اختيارية",
	summary: "الخطوة {step} من {steps}",
};

/**
 * German, whose long words get a hyphen or wrap, and Arabic, whose steps run from right to left.
 *
 * @category Components/Navigation/Stepper
 */
export default function StepperLanguages() {
	const step = ref("delivery");
	return (
		<div class="_display:flex _flex-direction:column _gap:xl _width:full">
			<div lang="de">
				<IStepper
					v-model:value={step.value}
					steps={german}
					labels={germanLabels}
					label="Bestellung"
				/>
			</div>
			<div dir="rtl" lang="ar">
				<IStepper v-model:value={step.value} steps={arabic} labels={arabicLabels} label="الطلب" />
			</div>
		</div>
	);
}
