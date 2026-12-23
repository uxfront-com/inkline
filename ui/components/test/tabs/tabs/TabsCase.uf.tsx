// A harness parent. Each `scenario` renders a different Tabs, with `Before` and `After` buttons around
// it. Unless it says otherwise, it's the default one's tabs:
//
// - `default`: an Account with a text field in each panel and a disabled Team, bound.
// - `unbound`: the same, with no binding.
// - `picked`: the same, with Billing open.
// - `vertical` and `manual`: the same, with that `orientation` or `activation`.
// - `heading`: named by a heading and described by a paragraph.
// - `icons`: an icon before each label, and a count after Profile's.
// - `text`: panels with only text in them.
// - `nested`: Plan's Tabs inside Billing's panel.
// - `sizes`: one at each of the three sizes.
// - `looks`: one in each variant.
// - `long`: twelve tabs, one with a long label.
// - `encoded`: tabs whose ids an address has to encode.
// - `attributes`: a class, a test id, a `title` and a `animationend` listener on the Tabs.
// - `disabled`: every tab disabled.
// - `unknown`: a `value` no tab has, with the first tab disabled, which warns in development.
// - `nameless` and `spaces`: a mistake each, which warns in development.
// - `driven`: the default one, with buttons of the page's own that open Security and Team, and that
//   take the last two tabs away.
// - `refused`: the default one, whose page never lets Billing open.
// - `late`: no tabs, and a button that adds them.
//
// It emits `valueChange` as the open tab of a bound Tabs changes, and `rootEnd`.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import ITabs from "../../../src/components/tabs/styled/ITabs.uf.tsx";
import type { TabItem } from "../../../src/components/tabs/types.ts";

export interface TabsCaseProps {
	scenario?:
		| "default"
		| "unbound"
		| "picked"
		| "vertical"
		| "manual"
		| "heading"
		| "icons"
		| "text"
		| "nested"
		| "sizes"
		| "looks"
		| "long"
		| "encoded"
		| "attributes"
		| "disabled"
		| "unknown"
		| "nameless"
		| "spaces"
		| "driven"
		| "refused"
		| "late";
}

const TABS: Array<TabItem> = [
	{ value: "profile", label: "Profile" },
	{ value: "billing", label: "Billing" },
	{ value: "team", label: "Team", disabled: true },
	{ value: "security", label: "Security" },
];
const LONG: Array<TabItem> = [
	{ value: "general", label: "General" },
	{ value: "members", label: "Members" },
	{ value: "roles", label: "Roles" },
	{ value: "billing", label: "Billing" },
	{ value: "invoices", label: "Invoices" },
	{ value: "sign-on", label: "Security and single sign-on for everyone in the organization" },
	{ value: "domains", label: "Domains" },
	{ value: "webhooks", label: "Webhooks" },
	{ value: "keys", label: "API keys" },
	{ value: "audit", label: "Audit log" },
	{ value: "exports", label: "Exports" },
	{ value: "danger", label: "Danger zone" },
];
const ENCODED: Array<TabItem> = [
	{ value: "profile", label: "Profile" },
	{ value: "größe", label: "Größe" },
	{ value: "50%25", label: "Half" },
];
const PLANS: Array<TabItem> = [
	{ value: "month", label: "Monthly" },
	{ value: "year", label: "Yearly" },
];
const FIRST_DISABLED: Array<TabItem> = [
	{ value: "team", label: "Team", disabled: true },
	{ value: "profile", label: "Profile" },
];
const SPACES: Array<TabItem> = [
	{ value: "two words", label: "Two" },
	{ value: "", label: "None" },
];

export default function TabsCase({ scenario = "default" }: TabsCaseProps) {
	const emit = defineEmits<{ valueChange: [value: string]; rootEnd: [] }>();
	const open = ref<string>(
		scenario === "picked" || scenario === "driven"
			? "billing"
			: scenario === "unknown"
				? "nowhere"
				: scenario === "late" || scenario === "disabled"
					? ""
					: "profile",
	);
	watch(
		() => open.value,
		(next) => {
			emit("valueChange", next);
			if (scenario === "refused" && next === "billing") {
				open.value = "profile";
			}
		},
	);
	const tabs = ref<Array<TabItem>>(
		scenario === "late"
			? []
			: scenario === "disabled"
				? TABS.filter((tab) => tab.disabled)
				: [...TABS],
	);
	const accounts = [
		"default",
		"picked",
		"vertical",
		"manual",
		"disabled",
		"driven",
		"refused",
		"late",
	];

	return (
		<div>
			<button type="button">Before</button>
			{accounts.includes(scenario) ? (
				<ITabs
					id="account"
					label="Account"
					tabs={tabs.value}
					orientation={scenario === "vertical" ? "vertical" : "horizontal"}
					activation={scenario === "manual" ? "manual" : "automatic"}
					v-model:value={open.value}
				>
					{{
						panel: (scope) => (
							<>
								<p>{scope.tab.label} settings</p>
								<input id={`${scope.tab.value}-field`} aria-label={`${scope.tab.label} field`} />
							</>
						),
					}}
				</ITabs>
			) : null}
			{scenario === "unbound" ? (
				<ITabs id="account" label="Account" tabs={TABS}>
					{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
				</ITabs>
			) : null}
			{scenario === "heading" ? (
				<>
					<h2 id="heading">Your account</h2>
					<p id="hint">Only you can see this.</p>
					<ITabs id="account" ariaLabelledby="heading" ariaDescribedby="hint" tabs={TABS}>
						{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
					</ITabs>
				</>
			) : null}
			{scenario === "icons" ? (
				<ITabs id="account" label="Account" tabs={TABS}>
					{{
						leading: (scope) => (
							<svg viewBox="0 0 16 16" role="img" aria-label="A picture">
								<circle cx="8" cy="8" r={scope.tab.disabled ? "4" : "6"} />
							</svg>
						),
						tab: (scope) => (
							<>
								{scope.tab.label}
								{scope.tab.value === "profile" ? <span> 3 unread</span> : null}
							</>
						),
						panel: (scope) => <p>{scope.tab.label} settings</p>,
					}}
				</ITabs>
			) : null}
			{scenario === "text" ? (
				<ITabs id="account" label="Account" tabs={TABS}>
					{{ panel: (scope) => <p>Only text about {scope.tab.label}</p> }}
				</ITabs>
			) : null}
			{scenario === "nested" ? (
				<ITabs id="account" label="Account" tabs={TABS}>
					{{
						panel: (scope) =>
							scope.tab.value === "billing" ? (
								<ITabs id="plan" label="Plan" tabs={PLANS}>
									{{
										panel: (inner) => (
											<p id={`${inner.tab.value}-price`}>{inner.tab.label} price</p>
										),
									}}
								</ITabs>
							) : (
								<p>{scope.tab.label} settings</p>
							),
					}}
				</ITabs>
			) : null}
			{scenario === "sizes" ? (
				<>
					<ITabs id="small" label="Small" size="sm" tabs={TABS}>
						{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
					</ITabs>
					<ITabs id="medium" label="Medium" size="md" tabs={TABS}>
						{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
					</ITabs>
					<ITabs id="large" label="Large" size="lg" tabs={TABS}>
						{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
					</ITabs>
				</>
			) : null}
			{scenario === "looks" ? (
				<>
					<ITabs id="line" label="Line" variant="line" color="neutral" tabs={TABS}>
						{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
					</ITabs>
					<ITabs id="pill" label="Pill" variant="pill" color="light" tabs={TABS}>
						{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
					</ITabs>
					<ITabs id="soft" label="Soft" variant="soft" tabs={TABS}>
						{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
					</ITabs>
				</>
			) : null}
			{scenario === "long" ? (
				<ITabs id="organization" label="Organization" tabs={LONG}>
					{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
				</ITabs>
			) : null}
			{scenario === "encoded" ? (
				<ITabs id="account" label="Account" tabs={ENCODED}>
					{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
				</ITabs>
			) : null}
			{scenario === "attributes" ? (
				<ITabs
					id="account"
					label="Account"
					tabs={TABS}
					class="settings"
					data-testid="settings"
					title="Your settings"
					onAnimationend={() => emit("rootEnd")}
				>
					{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
				</ITabs>
			) : null}
			{scenario === "unknown" ? (
				<ITabs id="account" label="Account" tabs={FIRST_DISABLED} v-model:value={open.value}>
					{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
				</ITabs>
			) : null}
			{scenario === "nameless" ? (
				<ITabs id="account" tabs={TABS}>
					{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
				</ITabs>
			) : null}
			{scenario === "spaces" ? (
				<ITabs id="my account" label="Account" tabs={SPACES}>
					{{ panel: (scope) => <p>{scope.tab.label} settings</p> }}
				</ITabs>
			) : null}
			{scenario === "driven" ? (
				<>
					<button
						type="button"
						onClick={() => {
							open.value = "security";
						}}
					>
						Open Security
					</button>
					<button
						type="button"
						onClick={() => {
							open.value = "team";
						}}
					>
						Open Team
					</button>
					<button
						type="button"
						onClick={() => {
							tabs.value = TABS.slice(0, 2);
						}}
					>
						Keep two
					</button>
				</>
			) : null}
			{scenario === "late" ? (
				<button
					type="button"
					onClick={() => {
						tabs.value = [...TABS];
					}}
				>
					Add tabs
				</button>
			) : null}
			<button type="button">After</button>
		</div>
	);
}
