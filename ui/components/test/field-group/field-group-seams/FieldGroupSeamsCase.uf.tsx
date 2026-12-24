// A harness parent. Each `scenario` renders Field Groups, each in a `[data-case]` that names it:
//
// - `mixed`: an Input, a Select, a Button and a Button with a menu, four times, so each one is
//   first, in the middle and last. `orientation` and `dir` lay them out, and `invalid` puts an error
//   on the Input and the Select.
// - `others`: what else joins, and what doesn't count.
// - `direction`: parts with a `dir` of their own, in a right-to-left and a left-to-right group.
// - `corners`: each control in each size, first in a right-to-left group.
// - `solids`: solid buttons side by side, in a row and in a column, and with an Input between them.
// - `overlays`: a Popover, a Dropdown Menu and a Tooltip in a group, and the same three outside one. A menu and a
//   tooltip between two solid buttons, too.
// - `narrow`: four controls with long labels in a `responsive` group.
// - `short`: a Select and a Combobox beside long buttons, in a row.
// - `small`: icon-only buttons at `xs`, in each orientation, and fields at `xs` in a column.
// - `names`: named by `label`, by visible text, by both and not at all, and what lands on the root.
import { ref } from "@uxfront/unframework";

import IBadge from "../../../src/components/badge/styled/IBadge.uf.tsx";
import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ICombobox from "../../../src/components/combobox/styled/ICombobox.uf.tsx";
import IDropdownMenu from "../../../src/components/dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../../src/components/dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IFieldGroup from "../../../src/components/field-group/styled/IFieldGroup.uf.tsx";
import IField from "../../../src/components/field/styled/IField.uf.tsx";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import IPopover from "../../../src/components/popover/styled/IPopover.uf.tsx";
import ISelect from "../../../src/components/select/styled/ISelect.uf.tsx";
import ITextarea from "../../../src/components/textarea/styled/ITextarea.uf.tsx";
import ITooltip from "../../../src/components/tooltip/styled/ITooltip.uf.tsx";

export interface FieldGroupSeamsCaseProps {
	scenario?:
		| "mixed"
		| "others"
		| "direction"
		| "corners"
		| "solids"
		| "overlays"
		| "narrow"
		| "short"
		| "small"
		| "names";
	orientation?: "horizontal" | "vertical" | "responsive";
	dir?: "ltr" | "rtl";
	invalid?: boolean;
}

const currencies = [
	{ value: "eur", label: "EUR" },
	{ value: "usd", label: "USD" },
];

const francs = [{ value: "chf", label: "Schweizer Franken" }];
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
const directions = ["horizontal", "vertical"] as const;
const columns = ["vertical", "responsive"] as const;
const orientations = ["horizontal", "vertical", "responsive"] as const;
const labels = ["Cut", "Copy", "Paste"];

export default function FieldGroupSeamsCase({
	scenario = "mixed",
	orientation = "horizontal",
	dir = "ltr",
	invalid = false,
}: FieldGroupSeamsCaseProps) {
	const currency = ref("eur");
	const franc = ref("chf");
	return (
		<div>
			{scenario === "mixed" ? (
				<div dir={dir}>
					<div data-case="input">
						<IFieldGroup orientation={orientation}>
							<IInput name="amount-0" ariaLabel="Amount" ariaInvalid={invalid ? true : undefined} />
							<ISelect
								name="currency-0"
								ariaLabel="Currency"
								options={currencies}
								ariaInvalid={invalid ? true : undefined}
								v-model:value={currency.value}
							/>
							<IButton label="Convert" color="primary" />
							<IButton label="More" color="primary" popovertarget="more-0" ariaHaspopup="menu" />
							<IDropdownMenu id="more-0">
								<IDropdownMenuItem>Swap</IDropdownMenuItem>
							</IDropdownMenu>
						</IFieldGroup>
					</div>
					<div data-case="select">
						<IFieldGroup orientation={orientation}>
							<ISelect
								name="currency-1"
								ariaLabel="Currency"
								options={currencies}
								ariaInvalid={invalid ? true : undefined}
								v-model:value={currency.value}
							/>
							<IButton label="Convert" color="primary" />
							<IButton label="More" color="primary" popovertarget="more-1" ariaHaspopup="menu" />
							<IDropdownMenu id="more-1">
								<IDropdownMenuItem>Swap</IDropdownMenuItem>
							</IDropdownMenu>
							<IInput name="amount-1" ariaLabel="Amount" ariaInvalid={invalid ? true : undefined} />
						</IFieldGroup>
					</div>
					<div data-case="button">
						<IFieldGroup orientation={orientation}>
							<IButton label="Convert" color="primary" />
							<IButton label="More" color="primary" popovertarget="more-2" ariaHaspopup="menu" />
							<IDropdownMenu id="more-2">
								<IDropdownMenuItem>Swap</IDropdownMenuItem>
							</IDropdownMenu>
							<IInput name="amount-2" ariaLabel="Amount" ariaInvalid={invalid ? true : undefined} />
							<ISelect
								name="currency-2"
								ariaLabel="Currency"
								options={currencies}
								ariaInvalid={invalid ? true : undefined}
								v-model:value={currency.value}
							/>
						</IFieldGroup>
					</div>
					<div data-case="menu">
						<IFieldGroup orientation={orientation}>
							<IButton label="More" color="primary" popovertarget="more-3" ariaHaspopup="menu" />
							<IDropdownMenu id="more-3">
								<IDropdownMenuItem>Swap</IDropdownMenuItem>
							</IDropdownMenu>
							<IInput name="amount-3" ariaLabel="Amount" ariaInvalid={invalid ? true : undefined} />
							<ISelect
								name="currency-3"
								ariaLabel="Currency"
								options={currencies}
								ariaInvalid={invalid ? true : undefined}
								v-model:value={currency.value}
							/>
							<IButton label="Convert" color="primary" />
						</IFieldGroup>
					</div>
				</div>
			) : null}
			{scenario === "others" ? (
				<div>
					<div data-case="combobox, textarea and select">
						<IFieldGroup>
							<ICombobox id="country" ariaLabel="Country" options={currencies} />
							<ITextarea name="note" ariaLabel="Note" />
							<ISelect
								name="currency"
								ariaLabel="Currency"
								options={currencies}
								v-model:value={currency.value}
							/>
						</IFieldGroup>
					</div>
					<div data-case="textarea, combobox and button">
						<IFieldGroup orientation="vertical">
							<ITextarea name="message" ariaLabel="Message" />
							<ICombobox id="topic" ariaLabel="Topic" options={currencies} />
							<IButton label="Send" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="text and a badge">
						<IFieldGroup>
							<span data-slot="text">https://</span>
							<IInput name="site" ariaLabel="Site" />
							<IBadge label="Beta" variant="outline" />
						</IFieldGroup>
					</div>
					<div data-case="a field first">
						<IFieldGroup>
							<IField id="first">
								{{ default: (control) => <IInput id={control.id} ariaLabel="Site" /> }}
							</IField>
							<IButton label="Go" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="a field in the middle">
						<IFieldGroup>
							<IButton label="Back" color="primary" />
							<IField id="middle">
								{{ default: (control) => <IInput id={control.id} ariaLabel="Site" /> }}
							</IField>
							<IButton label="Go" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="a field last">
						<IFieldGroup>
							<IButton label="Go" color="primary" />
							<IField id="last">
								{{ default: (control) => <IInput id={control.id} ariaLabel="Site" /> }}
							</IField>
						</IFieldGroup>
					</div>
					<div data-case="a field in a column">
						<IFieldGroup orientation="vertical">
							<IButton label="Back" color="primary" />
							<IField id="column">
								{{ default: (control) => <IInput id={control.id} ariaLabel="Site" /> }}
							</IField>
							<IButton label="Go" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="a wrapper">
						<IFieldGroup>
							<div>
								<IInput name="wrapped" ariaLabel="Site" />
							</div>
							<IButton label="Go" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="a hidden last">
						<IFieldGroup>
							<IButton label="Save" variant="outline" />
							<IButton label="Copy" variant="outline" />
							<div hidden>
								<IButton label="Gone" variant="outline" />
							</div>
						</IFieldGroup>
					</div>
					<div data-case="a button in an input">
						<IFieldGroup>
							<IInput name="query" ariaLabel="Query">
								{{
									actions: () => (
										<IButton label="Clear" size="xs" color="primary" disabled={true} />
									),
								}}
							</IInput>
							<IButton label="Search" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="a disabled middle">
						<IFieldGroup>
							<IButton label="Edit" variant="outline" />
							<IButton label="Publish" variant="outline" disabled={true} />
							<IButton label="Share" variant="outline" />
						</IFieldGroup>
					</div>
				</div>
			) : null}
			{scenario === "direction" ? (
				<div>
					<div data-case="in a right-to-left group" dir="rtl">
						<IFieldGroup>
							<span data-slot="text" dir="ltr">
								https://
							</span>
							<IInput name="site" ariaLabel="Site" dir="ltr" />
							<ITextarea name="note" ariaLabel="Note" dir="auto" />
							<div dir="auto">
								<IInput name="wrapped" ariaLabel="City" size="xl" />
							</div>
							<IButton label="Go" color="primary" dir="ltr" />
							<IButton label="Next" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="in a left-to-right group" dir="ltr">
						<IFieldGroup>
							<IButton label="Back" color="primary" />
							<IButton label="Go" color="primary" dir="rtl" />
							<ISelect
								name="currency"
								ariaLabel="Currency"
								options={currencies}
								v-model:value={currency.value}
								dir="rtl"
							/>
							<IInput name="city" ariaLabel="City" dir="rtl" />
						</IFieldGroup>
					</div>
				</div>
			) : null}
			{scenario === "corners" ? (
				<div dir="rtl">
					<div data-case="text">
						<IFieldGroup>
							<span data-slot="text">https://</span>
							<IButton label="Go" />
						</IFieldGroup>
					</div>
					{sizes.map((size) => (
						<div key={size}>
							<div data-case={`input ${size}`}>
								<IFieldGroup>
									<IInput name={`input-${size}`} ariaLabel="Site" size={size} />
									<IButton label="Go" size={size} />
								</IFieldGroup>
							</div>
							<div data-case={`textarea ${size}`}>
								<IFieldGroup>
									<ITextarea name={`textarea-${size}`} ariaLabel="Note" size={size} />
									<IButton label="Go" size={size} />
								</IFieldGroup>
							</div>
							<div data-case={`select ${size}`}>
								<IFieldGroup>
									<ISelect
										name={`select-${size}`}
										ariaLabel="Currency"
										options={currencies}
										size={size}
									/>
									<IButton label="Go" size={size} />
								</IFieldGroup>
							</div>
							<div data-case={`button ${size}`}>
								<IFieldGroup>
									<IButton label="Back" size={size} />
									<IButton label="Go" size={size} />
								</IFieldGroup>
							</div>
							<div data-case={`badge ${size}`}>
								<IFieldGroup>
									<IBadge label="Beta" size={size} />
									<IButton label="Go" size={size} />
								</IFieldGroup>
							</div>
						</div>
					))}
				</div>
			) : null}
			{scenario === "solids" ? (
				<div>
					{directions.map((direction) => (
						<div key={direction} data-case={direction}>
							<IFieldGroup orientation={direction}>
								<IButton label="Save" color="primary" />
								<IButton label="Copy" color="primary" />
								<IButton label="Share" color="primary" />
							</IFieldGroup>
						</div>
					))}
					<div data-case="disabled">
						<IFieldGroup>
							<IButton label="Save" color="primary" />
							<IButton label="Copy" color="primary" disabled={true} />
							<IButton label="Share" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="around">
						<IFieldGroup>
							<IButton label="Less" color="primary" />
							<IInput name="amount" ariaLabel="Amount" />
							<IButton label="More" color="primary" />
						</IFieldGroup>
					</div>
				</div>
			) : null}
			{scenario === "overlays" ? (
				<div>
					<div data-case="inside">
						<IFieldGroup>
							<IButton
								label="Filters"
								variant="outline"
								popovertarget="inside-popover"
								ariaHaspopup="dialog"
							/>
							<IPopover id="inside-popover" title="Filters">
								<IInput name="inside-owner" ariaLabel="Owner" />
								<IButton label="Apply" color="primary" />
								<IButton label="Reset" color="primary" />
							</IPopover>
							<IButton
								id="inside"
								label="Archive"
								variant="outline"
								ariaDescribedby="inside-tooltip"
							/>
							<ITooltip trigger="inside" label="Stays in search" />
							<IButton
								label="More"
								variant="outline"
								popovertarget="inside-menu"
								ariaHaspopup="menu"
							/>
							<IDropdownMenu id="inside-menu">
								<IDropdownMenuItem>Rename</IDropdownMenuItem>
							</IDropdownMenu>
						</IFieldGroup>
					</div>
					<div data-case="outside">
						<IButton label="Filters" popovertarget="outside-popover" ariaHaspopup="dialog" />
						<IPopover id="outside-popover" title="Filters">
							<IInput name="outside-owner" ariaLabel="Owner" />
							<IButton label="Apply" color="primary" />
							<IButton label="Reset" color="primary" />
						</IPopover>
						<IButton id="outside" label="Archive" ariaDescribedby="outside-tooltip" />
						<ITooltip trigger="outside" label="Stays in search" />
						<IButton label="More" popovertarget="outside-menu" ariaHaspopup="menu" />
						<IDropdownMenu id="outside-menu">
							<IDropdownMenuItem>Rename</IDropdownMenuItem>
						</IDropdownMenu>
					</div>
					<div data-case="between">
						<IFieldGroup>
							<IButton
								id="between"
								label="Save"
								color="primary"
								popovertarget="between-menu"
								ariaHaspopup="menu"
							/>
							<IDropdownMenu id="between-menu">
								<IDropdownMenuItem>Save a copy</IDropdownMenuItem>
							</IDropdownMenu>
							<ITooltip trigger="between" label="Saves for everyone" />
							<IButton label="Publish" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="nested">
						<IFieldGroup>
							<IButton label="Open" popovertarget="nested-popover" ariaHaspopup="dialog" />
							<IPopover id="nested-popover" title="Search">
								<IFieldGroup>
									<IInput name="nested" ariaLabel="Query" />
									<IButton label="Search" color="primary" />
								</IFieldGroup>
							</IPopover>
							<IButton label="Next" />
						</IFieldGroup>
					</div>
				</div>
			) : null}
			{scenario === "narrow" ? (
				<div data-case="narrow">
					<IFieldGroup label="Währung umrechnen" orientation="responsive">
						<ISelect
							name="currency"
							ariaLabel="Währung"
							options={francs}
							v-model:value={franc.value}
						/>
						<IInput name="amount" ariaLabel="Umzurechnender Gesamtbetrag" />
						<IButton label="Währungsumrechnung" color="primary" />
						<IButton
							label="Benachrichtigungseinstellungen"
							color="primary"
							popovertarget="narrow-menu"
							ariaHaspopup="menu"
						/>
						<IDropdownMenu id="narrow-menu">
							<IDropdownMenuItem>Alle</IDropdownMenuItem>
						</IDropdownMenu>
					</IFieldGroup>
				</div>
			) : null}
			{scenario === "short" ? (
				<div>
					<div data-case="select">
						<IFieldGroup>
							<ISelect
								name="currency"
								ariaLabel="Currency"
								options={currencies}
								v-model:value={currency.value}
							/>
							<IInput name="amount" ariaLabel="Amount" />
							<IButton label="Convert now" color="primary" />
						</IFieldGroup>
					</div>
					<div data-case="combobox">
						<IFieldGroup>
							<ICombobox
								id="to"
								ariaLabel="To"
								options={currencies}
								v-model:value={currency.value}
							/>
							<IInput name="to-amount" ariaLabel="Amount" />
							<IButton label="Convert now" color="primary" />
						</IFieldGroup>
					</div>
				</div>
			) : null}
			{scenario === "small" ? (
				<div>
					{orientations.map((direction) => (
						<div key={direction} data-case={direction}>
							<IFieldGroup orientation={direction}>
								{labels.map((label) => (
									<IButton key={label} label={label} iconOnly={true} size="xs" variant="outline">
										{{
											leading: () => (
												<svg viewBox="0 0 24 24">
													<path d="M4 12h16" />
												</svg>
											),
										}}
									</IButton>
								))}
							</IFieldGroup>
						</div>
					))}
					{columns.map((direction) => (
						<div key={direction} data-case={`fields, ${direction}`}>
							<IFieldGroup orientation={direction}>
								<IButton label="Back" size="xs" variant="outline" />
								<IInput name={`city-${direction}`} ariaLabel="City" size="xs" />
								<ISelect
									name={`currency-${direction}`}
									ariaLabel="Currency"
									options={currencies}
									size="xs"
								/>
								<IButton label="Go" size="xs" variant="outline" />
								<IInput name={`site-${direction}`} ariaLabel="Site" size="xs" />
							</IFieldGroup>
						</div>
					))}
				</div>
			) : null}
			{scenario === "names" ? (
				<div>
					<h2 id="heading">Convert money</h2>
					<p id="hint">Rates update every minute</p>
					<IFieldGroup id="by-label" label="Send money" ariaDescribedby="hint">
						<IInput name="send" ariaLabel="Amount to send" />
						<IButton label="Send" />
					</IFieldGroup>
					<IFieldGroup id="by-text" label="Not this" ariaLabelledby="heading">
						<IInput name="convert" ariaLabel="Amount to convert" />
						<IButton label="Convert" />
					</IFieldGroup>
					<IFieldGroup id="no-name" class="mine" title="Search" lang="en" block={true}>
						<IInput name="query" ariaLabel="Query" />
						<IButton label="Search" />
					</IFieldGroup>
				</div>
			) : null}
		</div>
	);
}
