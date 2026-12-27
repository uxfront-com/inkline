// A form around one Splitter, with buttons for what the app does. An `<output>` shows the size it holds,
// and another every `commit`, so a spec can tell an update from a save. `loose` binds nothing.
import { ref, watch } from "@uxfront/unframework";

import ISplitter from "../../../src/components/splitter/styled/ISplitter.uf.tsx";

export interface SplitterCaseProps {
	value?: number;
	folded?: boolean;
	foldable?: "start" | "end";
	orientation?: "horizontal" | "vertical";
	min?: number;
	max?: number;
	step?: number;
	label?: string;
	color?: "light" | "dark" | "neutral";
	/** A class of the page's own on the Splitter. */
	look?: string;
	dir?: "ltr" | "rtl";
	/** What's in the end panel. */
	kind?: "text" | "frame" | "tall" | "splitter";
	/** The app takes nothing above this. */
	cap?: number;
	/** The app takes no change at all. */
	refuse?: boolean;
	loose?: boolean;
}

interface Saved {
	value: number;
	folded: boolean;
}

export default function SplitterCase({
	value = 50,
	folded = false,
	foldable,
	orientation,
	min,
	max,
	step,
	label = "File list width",
	color,
	look = "",
	dir = "ltr",
	kind = "text",
	cap = 100,
	refuse = false,
	loose = false,
}: SplitterCaseProps) {
	const size = ref(value);
	const away = ref(folded);
	const saved = ref<Array<string>>([]);
	const inner = ref<Array<string>>([]);
	watch(
		() => size.value,
		(next) => {
			if (refuse) {
				size.value = value;
			} else if (next > cap) {
				size.value = cap;
			}
		},
	);
	return (
		<div dir={dir}>
			<button
				type="button"
				data-test="to-70"
				onClick={() => {
					size.value = 70;
				}}
			>
				70
			</button>
			<button
				type="button"
				data-test="to-95"
				onClick={() => {
					size.value = 95;
				}}
			>
				95
			</button>
			<button
				type="button"
				data-test="fold"
				onClick={() => {
					away.value = !away.value;
				}}
			>
				fold
			</button>
			<output data-test="value">
				{size.value} {away.value ? "folded" : "open"}
			</output>
			<output data-test="saved">{saved.value.join(" ")}</output>
			<output data-test="inner">{inner.value.join(" ")}</output>
			<form aria-label="Files">
				{loose ? (
					<ISplitter label={label} foldable={foldable}>
						{{ start: () => <a href="#menu">Menu</a>, end: () => <p>Text</p> }}
					</ISplitter>
				) : (
					<ISplitter
						class={look}
						label={label}
						foldable={foldable}
						orientation={orientation}
						min={min}
						max={max}
						step={step}
						color={color}
						v-model:value={size.value}
						v-model:folded={away.value}
						onCommit={(next: Saved) => {
							saved.value = [
								...saved.value,
								`${String(next.value)}${next.folded ? "-folded" : ""}`,
							];
						}}
					>
						{{
							start: () => (
								<p>
									<a href="#menu">Menu</a> and the hours we open on weekdays
								</p>
							),
							end: () =>
								kind === "frame" ? (
									<iframe title="Preview" src="about:blank" />
								) : kind === "tall" ? (
									<div>
										<p>We open at 8 on weekdays and at 10 on weekends.</p>
										<p>The kitchen closes an hour before we do, on every day.</p>
										<p>Call us about a table for more than eight people.</p>
										<p>The garden is open from May, when it doesn't rain.</p>
										<p>We're closed for two weeks in the summer.</p>
										<a href="#last">The last line</a>
									</div>
								) : kind === "splitter" ? (
									<ISplitter
										label="File height"
										orientation="vertical"
										onCommit={(next: Saved) => {
											inner.value = [...inner.value, String(next.value)];
										}}
									>
										{{ start: () => <p>Text</p>, end: () => <p>Comments</p> }}
									</ISplitter>
								) : (
									<label>
										Note <input data-test="note" />
									</label>
								),
						}}
					</ISplitter>
				)}
				<button type="submit">Send</button>
			</form>
		</div>
	);
}
