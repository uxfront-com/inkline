// A harness parent, with one Stepper for each scenario. `place` is a checkout with a step in each
// state, bound to the page, which shows the value and moves it with a button of its own. `links` has a
// page for each step, and `long` eight long names. `words` is in German, named by a heading, vertical,
// large and neutral. `unbound` binds nothing. `fresh` hands over new step objects on each change, as an
// app that works out each status does. `both` has a step that's current and done, one that's current and
// failed, and an optional one that failed. `attributes` sets what the Stepper doesn't declare, a
// listener included. `unknown`, `repeated` and `single` each make a
// mistake it warns about, and `none` has no steps at all. `branch` is an order that can become a gift: a
// step comes in before the current one, and the first one changes its state.
// `rootEnd` reports each `animationend` that listener hears: Unframework refuses a click handler on a
// `<div>` in its own source (`UF3030`).
import { computed, defineEmits, ref } from "@uxfront/unframework";

import IStepper from "../../../src/components/stepper/styled/IStepper.uf.tsx";
import type { StepperStep } from "../../../src/components/stepper/types.ts";

const long = [
	"Eligibility and residence",
	"Personal details and contacts",
	"Donaudampfschifffahrtsgesellschaft",
	"Employment history, last five years",
	"Income, savings and investments",
	"Supporting documents to upload",
	"Declarations and consent forms",
	"Review everything and submit",
].map((label, index): StepperStep => ({
	value: `s${index + 1}`,
	label,
	status: index < 2 ? "done" : undefined,
}));
const checkout: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", status: "error" },
	{ value: "delivery", label: "Delivery", reachable: true },
	{ value: "gift", label: "Gift note", optional: true },
	{ value: "pay", label: "Payment" },
];
const links: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done", href: "#cart" },
	{ value: "address", label: "Address", href: "#address" },
	{ value: "pay", label: "Payment", href: "#pay" },
];
const german: Array<StepperStep> = [
	{ value: "cart", label: "Warenkorb", status: "done" },
	{ value: "address", label: "Adresse", status: "error", optional: true },
	{ value: "pay", label: "Zahlung" },
];
const locked: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done", reachable: false },
	{ value: "address", label: "Address", status: "done" },
	{ value: "pay", label: "Payment", status: "error" },
	{ value: "gift", label: "Gift note", status: "error", optional: true },
];
const order: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", reachable: true },
	{ value: "pay", label: "Payment" },
];
const giftOrder: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "error", optional: true },
	{ value: "gift", label: "Gift note", reachable: true },
	{ value: "address", label: "Address", reachable: true },
	{ value: "pay", label: "Payment" },
];
const repeated: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "cart", label: "Basket", status: "done" },
	{ value: "pay", label: "Payment" },
];

export default function StepperCase({
	scenario = "place",
	size = "md",
}: {
	scenario?:
		| "place"
		| "links"
		| "long"
		| "words"
		| "unbound"
		| "fresh"
		| "both"
		| "attributes"
		| "unknown"
		| "repeated"
		| "single"
		| "none"
		| "branch";
	size?: "sm" | "md" | "lg";
}) {
	const emit = defineEmits<{ rootEnd: [] }>();
	const at = ref("delivery");
	const third = ref("s3");
	const address = ref("address");
	const pay = ref("pay");
	const cart = ref("cart");
	const nowhere = ref("nowhere");
	const isGift = ref(false);

	const now = ref("three");
	const fresh = computed(() =>
		["one", "two", "three", "four"].map((key): StepperStep => ({
			value: key,
			label: key,
			status: key !== "four" && key !== now.value ? "done" : undefined,
			reachable: key !== "four",
		})),
	);

	return (
		<div>
			{scenario === "place" ? (
				<>
					<IStepper v-model:value={at.value} steps={checkout} label="Checkout" size={size} />
					<output>{at.value}</output>
					<button type="button" id="next" onClick={() => (at.value = "gift")}>
						Continue
					</button>
				</>
			) : null}
			{scenario === "links" ? <IStepper v-model:value={address.value} steps={links} /> : null}
			{scenario === "long" ? (
				<IStepper v-model:value={third.value} steps={long} size={size} />
			) : null}
			{scenario === "words" ? (
				<>
					<h2 id="order">Bestellung</h2>
					<IStepper
						v-model:value={cart.value}
						steps={german}
						ariaLabelledby="order"
						orientation="vertical"
						size="lg"
						color="neutral"
						labels={{
							current: "aktueller Schritt",
							done: "erledigt",
							todo: "noch offen",
							error: "bitte korrigieren",
							optional: "freiwillig",
							summary: "Schritt {step} von {steps}",
						}}
					/>
				</>
			) : null}
			{scenario === "unbound" ? <IStepper steps={checkout} /> : null}
			{scenario === "fresh" ? (
				<>
					<IStepper v-model:value={now.value} steps={fresh.value} />
					<output>{now.value}</output>
				</>
			) : null}
			{scenario === "both" ? (
				<>
					<IStepper v-model:value={address.value} steps={locked} label="Done" />
					<IStepper v-model:value={pay.value} steps={locked} label="Failed" />
				</>
			) : null}
			{scenario === "attributes" ? (
				<IStepper
					id="mine"
					class="page"
					title="Your order"
					v-model:value={address.value}
					steps={links}
					onAnimationend={() => emit("rootEnd")}
				/>
			) : null}
			{scenario === "unknown" ? <IStepper v-model:value={nowhere.value} steps={checkout} /> : null}
			{scenario === "repeated" ? <IStepper v-model:value={cart.value} steps={repeated} /> : null}
			{scenario === "single" ? (
				<IStepper v-model:value={cart.value} steps={checkout.slice(0, 1)} />
			) : null}
			{scenario === "branch" ? (
				<>
					<IStepper v-model:value={address.value} steps={isGift.value ? giftOrder : order} />
					<output>{address.value}</output>
					<button type="button" id="gift" onClick={() => (isGift.value = !isGift.value)}>
						This is a gift
					</button>
				</>
			) : null}
			{scenario === "none" ? <IStepper steps={[]} /> : null}
		</div>
	);
}
