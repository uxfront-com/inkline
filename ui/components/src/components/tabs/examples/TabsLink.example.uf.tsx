import "virtual:styleframe.css";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ITabs from "../styled/ITabs.uf.tsx";

const tabs = [
	{ value: "about", label: "About" },
	{ value: "people", label: "People" },
	{ value: "address", label: "Address" },
];
const text: Record<string, string> = {
	about: "What the company does, in a sentence or two.",
	people: "Everyone who works here.",
};

/**
 * Links that open a tab, one to a panel and one to a field inside a closed panel. Every tab is a link of
 * its own too, at `#<id>-<value>`.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsLink() {
	return (
		<div class="_display:grid _gap:md">
			<p class="_margin:[0]">
				Go to <a href="#company-people">People</a>, or to the <a href="#company-city">City</a>{" "}
				field.
			</p>
			<ITabs id="company" label="Company" tabs={tabs}>
				{{
					panel: (scope) =>
						scope.tab.value === "address" ? (
							<IField id="company-city" label="City">
								{{
									default: (control) => (
										<IInput
											id={control.id}
											name="company-city"
											autocomplete="off"
											ariaDescribedby={control.ariaDescribedby}
											ariaInvalid={control.ariaInvalid}
											required={control.required}
											disabled={control.disabled}
											size={control.size}
										/>
									),
								}}
							</IField>
						) : (
							<p class="_margin:[0]">{text[scope.tab.value]}</p>
						),
				}}
			</ITabs>
		</div>
	);
}
