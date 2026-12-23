// A harness parent. Each `scenario` renders different Toggle Groups between a `Before` and an `After`
// button. Unless it says otherwise, a View has one on, List, and a Text style has several, Bold, and
// each has a disabled item in the middle:
//
// - `default`: both, bound, and a button of the page's own that turns Map on and every style off.
// - `rtl` and `vertical`: the same, right to left, or in a column.
// - `heading`: a View named by a heading and described by a paragraph.
// - `icons`: an icon before each label, then a Text style with icons alone at each size.
// - `empty`: a Text style with `iconOnly` and no icon, which warns in development.
// - `nameless`: a View with no name, which warns in development.
// - `sizes`: a View at each size.
// - `looks`: each variant, and each color.
// - `long`: German labels longer than a phone is wide.
// - `form`: two Views in a form, one that starts on List and one with nothing on, and a Text style,
//   with a reset button.
// - `disabled`: a whole View and a whole Text style that are disabled, in a form.
// - `unbound`: a View, another one and a Text style, with no value and no name for the radios.
// - `refused`: a bound View whose page never lets Map on.
// - `slow`: a bound View that changes a view that takes long to draw.
// - `attributes`: a class, an id, a `lang`, a `title` and an `animationend` listener on a View.
//
// It emits `view` and `format` as a bound value changes, `other` for the form's second View, and
// `rootEnd`.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IToggleGroup from "../../../src/components/toggle-group/styled/IToggleGroup.uf.tsx";
import type { ToggleGroupOption } from "../../../src/components/toggle-group/types.ts";
import { slowly } from "./slowly";

export interface ToggleGroupCaseProps {
	scenario?:
		| "default"
		| "rtl"
		| "vertical"
		| "heading"
		| "icons"
		| "empty"
		| "nameless"
		| "sizes"
		| "looks"
		| "long"
		| "form"
		| "disabled"
		| "unbound"
		| "refused"
		| "slow"
		| "attributes";
}

const VIEWS: Array<ToggleGroupOption> = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board", disabled: true },
	{ value: "table", label: "Table" },
	{ value: "map", label: "Map" },
];
const STYLES: Array<ToggleGroupOption> = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic", disabled: true },
	{ value: "underline", label: "Underline" },
];
const LONG: Array<ToggleGroupOption> = [
	{ value: "mentions", label: "Nur Erwähnungen und direkte Antworten" },
	{ value: "captain", label: "Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichen" },
	{ value: "none", label: "Keine" },
];

export default function ToggleGroupCase({ scenario = "default" }: ToggleGroupCaseProps) {
	const emit = defineEmits<{
		view: [value: string];
		other: [value: string];
		format: [value: Array<string>];
		rootEnd: [];
	}>();
	const view = ref("list");
	const other = ref("");
	const format = ref<Array<string>>(["bold"]);
	const mentions = ref("mentions");
	const none = ref<Array<string>>(["none"]);
	// What the groups that only render start with.
	const list = ref("list");
	const bold = ref<Array<string>>(["bold"]);
	watch(
		() => view.value,
		(next) => {
			emit("view", next);
			if (scenario === "refused" && next === "map") {
				view.value = "list";
			}
		},
	);
	watch(
		() => other.value,
		(next) => emit("other", next),
	);
	watch(
		() => format.value,
		(next) => emit("format", next),
	);
	const both = ["default", "rtl", "vertical"];

	return (
		<div dir={scenario === "rtl" ? "rtl" : "ltr"}>
			<button type="button">Before</button>
			{both.includes(scenario) ? (
				<>
					<IToggleGroup
						label="View"
						name="view"
						options={VIEWS}
						orientation={scenario === "vertical" ? "vertical" : "horizontal"}
						v-model:value={view.value}
					/>
					<IToggleGroup
						label="Text style"
						multiple={true}
						options={STYLES}
						orientation={scenario === "vertical" ? "vertical" : "horizontal"}
						v-model:value={format.value}
					/>
				</>
			) : null}
			{scenario === "refused" ? (
				<IToggleGroup label="View" name="view" options={VIEWS} v-model:value={view.value} />
			) : null}
			{scenario === "slow" ? (
				<>
					<IToggleGroup label="View" name="view" options={VIEWS} v-model:value={view.value} />
					<p>{slowly(view.value)}</p>
				</>
			) : null}
			{scenario === "heading" ? (
				<>
					<h2 id="heading">Project view</h2>
					<p id="hint">Only you see this.</p>
					<IToggleGroup
						label="Unused"
						ariaLabelledby="heading"
						ariaDescribedby="hint"
						name="view"
						options={VIEWS}
						v-model:value={list.value}
					/>
				</>
			) : null}
			{scenario === "icons" ? (
				<>
					<IToggleGroup label="View" name="view" options={VIEWS} v-model:value={list.value}>
						{{
							leading: (scope) => (
								<svg viewBox="0 0 16 16" role="img" aria-label={`${scope.option.value} picture`}>
									<circle cx="8" cy="8" r="6" />
								</svg>
							),
						}}
					</IToggleGroup>
					<IToggleGroup
						label="Small"
						size="sm"
						multiple={true}
						iconOnly={true}
						options={STYLES}
						v-model:value={bold.value}
					>
						{{
							leading: (scope) => (
								<svg viewBox="0 0 16 16" data-icon={scope.option.value}>
									<circle cx="8" cy="8" r="6" />
								</svg>
							),
						}}
					</IToggleGroup>
					<IToggleGroup
						label="Medium"
						size="md"
						multiple={true}
						iconOnly={true}
						options={STYLES}
						v-model:value={bold.value}
					>
						{{
							leading: (scope) => (
								<svg viewBox="0 0 16 16" data-icon={scope.option.value}>
									<circle cx="8" cy="8" r="6" />
								</svg>
							),
						}}
					</IToggleGroup>
					<IToggleGroup
						label="Large"
						size="lg"
						name="large"
						iconOnly={true}
						options={VIEWS}
						v-model:value={list.value}
					>
						{{
							leading: (scope) => (
								<svg viewBox="0 0 16 16" data-icon={scope.option.value}>
									<circle cx="8" cy="8" r="6" />
								</svg>
							),
						}}
					</IToggleGroup>
				</>
			) : null}
			{scenario === "empty" ? (
				<IToggleGroup
					label="Text style"
					multiple={true}
					iconOnly={true}
					options={STYLES}
					v-model:value={bold.value}
				/>
			) : null}
			{scenario === "nameless" ? (
				<IToggleGroup name="view" options={VIEWS} v-model:value={list.value} />
			) : null}
			{scenario === "sizes" ? (
				<>
					<IToggleGroup
						label="Small"
						name="small"
						size="sm"
						options={VIEWS}
						v-model:value={list.value}
					/>
					<IToggleGroup
						label="Medium"
						name="medium"
						size="md"
						options={VIEWS}
						v-model:value={list.value}
					/>
					<IToggleGroup
						label="Large"
						name="large"
						size="lg"
						options={VIEWS}
						v-model:value={list.value}
					/>
				</>
			) : null}
			{scenario === "looks" ? (
				<>
					<IToggleGroup
						label="Solid"
						name="solid"
						color="light"
						options={VIEWS}
						v-model:value={list.value}
					/>
					<IToggleGroup
						label="Outline"
						name="outline"
						color="dark"
						variant="outline"
						options={VIEWS}
						v-model:value={list.value}
					/>
					<IToggleGroup
						label="Ghost"
						multiple={true}
						color="neutral"
						variant="ghost"
						options={STYLES}
						v-model:value={bold.value}
					/>
				</>
			) : null}
			{scenario === "long" ? (
				<>
					<IToggleGroup
						label="Mitteilungen"
						name="mentions"
						options={LONG}
						v-model:value={mentions.value}
					/>
					<IToggleGroup
						label="Mitteilungen, senkrecht"
						orientation="vertical"
						multiple={true}
						options={LONG}
						v-model:value={none.value}
					/>
				</>
			) : null}
			{scenario === "form" ? (
				<form>
					<IToggleGroup label="View" name="view" options={VIEWS} v-model:value={view.value} />
					<IToggleGroup label="Other" name="other" options={VIEWS} v-model:value={other.value} />
					<IToggleGroup
						label="Text style"
						multiple={true}
						options={STYLES}
						v-model:value={format.value}
					/>
					<button type="reset">Reset</button>
				</form>
			) : null}
			{scenario === "disabled" ? (
				<form>
					<IToggleGroup
						label="View"
						name="view"
						disabled={true}
						options={VIEWS}
						v-model:value={list.value}
					/>
					<IToggleGroup
						label="Text style"
						multiple={true}
						disabled={true}
						options={STYLES}
						v-model:value={bold.value}
					/>
				</form>
			) : null}
			{scenario === "unbound" ? (
				<>
					<IToggleGroup label="View" options={VIEWS} />
					<IToggleGroup label="Other" options={VIEWS} />
					<IToggleGroup label="Text style" multiple={true} options={STYLES} />
				</>
			) : null}
			{scenario === "attributes" ? (
				<IToggleGroup
					label="View"
					name="view"
					options={VIEWS}
					v-model:value={list.value}
					id="view"
					class="mine"
					lang="en"
					title="How the project looks"
					onAnimationend={() => emit("rootEnd")}
				/>
			) : null}
			<button type="button">After</button>
			{scenario === "default" ? (
				<button
					type="button"
					onClick={() => {
						view.value = "map";
						format.value = [];
					}}
				>
					Set both
				</button>
			) : null}
			<output>
				{view.value}|{format.value.join(",")}
			</output>
		</div>
	);
}
