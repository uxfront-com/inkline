// Every kind of tool in one bar. The buttons after it are the app's, and change the tools. Each value a
// tool holds is written in an `<output>`, so a spec can tell a move from a change.
import { ref } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ICheckbox from "../../../src/components/checkbox/styled/ICheckbox.uf.tsx";
import IDropdownMenu from "../../../src/components/dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../../src/components/dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IPopover from "../../../src/components/popover/styled/IPopover.uf.tsx";
import ISelect from "../../../src/components/select/styled/ISelect.uf.tsx";
import IToggleGroup from "../../../src/components/toggle-group/styled/IToggleGroup.uf.tsx";
import IToolbar from "../../../src/components/toolbar/styled/IToolbar.uf.tsx";
import IToolbarSeparator from "../../../src/components/toolbar/styled/IToolbarSeparator.uf.tsx";

export interface ToolbarCaseProps {
	scenario?: "default" | "rtl" | "vertical";
}

const STYLES = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
];
const ALIGNMENTS = [
	{ value: "left", label: "Left" },
	{ value: "center", label: "Center" },
	{ value: "right", label: "Right" },
];
const FONTS = [
	{ value: "sans", label: "Sans" },
	{ value: "serif", label: "Serif" },
];
const MORE_FONTS = [...FONTS, { value: "mono", label: "Mono" }];

export default function ToolbarCase({ scenario = "default" }: ToolbarCaseProps) {
	const styles = ref<Array<string>>(["bold"]);
	const alignment = ref("center");
	const font = ref("sans");
	const fonts = ref(FONTS);
	const rulers = ref(false);
	const undone = ref(0);
	const redone = ref(0);
	const ran = ref("");
	const steps = ref(2);
	const hasRedo = ref(true);
	const isOff = ref(false);

	return (
		<div dir={scenario === "rtl" ? "rtl" : "ltr"}>
			<button type="button" data-test="before">
				Before
			</button>
			<IToolbar
				label="Text formatting"
				orientation={scenario === "vertical" ? "vertical" : "horizontal"}
			>
				<IButton
					label="Undo"
					disabled={isOff.value || steps.value <= 0}
					onClick={() => {
						steps.value -= 1;
						undone.value += 1;
					}}
				/>
				{hasRedo.value ? (
					<IButton
						label="Redo"
						onClick={() => {
							redone.value += 1;
						}}
					/>
				) : null}
				<IButton label="Paste" disabled={true} focusableWhenDisabled={true} />
				<IButton label="Never" disabled={true} />
				<IToolbarSeparator />
				<IToggleGroup
					label="Text style"
					multiple={true}
					options={STYLES}
					v-model:value={styles.value}
				/>
				<IToggleGroup label="Alignment" options={ALIGNMENTS} v-model:value={alignment.value} />
				<IToolbarSeparator />
				<IButton popovertarget="case-more" ariaHaspopup="menu" label="More" />
				<IDropdownMenu id="case-more">
					<IDropdownMenuItem
						onSelect={() => {
							ran.value = "Duplicate";
						}}
					>
						Duplicate
					</IDropdownMenuItem>
					<IDropdownMenuItem
						onSelect={() => {
							ran.value = "Archive";
						}}
					>
						Archive
					</IDropdownMenuItem>
				</IDropdownMenu>
				<ISelect
					id="case-font"
					ariaLabel="Font"
					options={fonts.value}
					nativeOnTouch={false}
					v-model:value={font.value}
				/>
				<ICheckbox label="Rulers" v-model:checked={rulers.value} />
				<IButton popovertarget="case-link" ariaHaspopup="dialog" label="Link" />
				<IPopover id="case-link" title="Link">
					<input aria-label="Address" />
				</IPopover>
				<div data-test="help">
					<IButton label="Help" href="#help" />
				</div>
			</IToolbar>
			<button type="button" data-test="after">
				After
			</button>
			<button
				type="button"
				data-test="redo"
				onClick={() => {
					hasRedo.value = !hasRedo.value;
				}}
			>
				Add or remove Redo
			</button>
			<button
				type="button"
				data-test="off"
				onClick={() => {
					isOff.value = !isOff.value;
				}}
			>
				Turn Undo off or on
			</button>
			<button
				type="button"
				data-test="fonts"
				onClick={() => {
					fonts.value = MORE_FONTS;
				}}
			>
				Add a font
			</button>
			<output data-test="values">
				{`${styles.value.join("+")} ${alignment.value} ${font.value} ${String(rulers.value)}`}
			</output>
			<output data-test="ran">
				{`${String(undone.value)} undone, ${String(redone.value)} redone, ${ran.value}`}
			</output>
		</div>
	);
}
