// The headless Toolbar around plain HTML tools, which know nothing about it. `scenario` picks the name
// and what else is in the bar.
import { ref } from "@uxfront/unframework";

import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import ISlider from "../../../src/components/slider/styled/ISlider.uf.tsx";
import IToolbarBase from "../../../src/components/toolbar/headless/IToolbarBase.uf.tsx";
import IToolbarSeparatorBase from "../../../src/components/toolbar/headless/IToolbarSeparatorBase.uf.tsx";

export interface ToolbarBaseCaseProps {
	scenario?: "default" | "named" | "vertical" | "nameless" | "unsupported";
}

export default function ToolbarBaseCase({ scenario = "default" }: ToolbarBaseCaseProps) {
	const isThere = ref(true);
	const hasPrint = ref(true);
	const zoom = ref("100");
	const volume = ref(50);

	return (
		<div>
			<h2 id="base-name">Page tools</h2>
			<button type="button" data-test="before">
				Before
			</button>
			<div data-test="panel">
				{isThere.value ? (
					<IToolbarBase
						id="base-tools"
						class="mine"
						lang="en"
						aria-controls="base-editor"
						label={scenario === "nameless" ? undefined : "Tools"}
						ariaLabelledby={scenario === "named" ? "base-name" : undefined}
						orientation={scenario === "vertical" ? "vertical" : "horizontal"}
					>
						<button type="button">Cut</button>
						<a href="#help">Help</a>
						<IToolbarSeparatorBase />
						{scenario === "unsupported" ? (
							<span>
								<IInput id="base-zoom" ariaLabel="Zoom" v-model:value={zoom.value} />
								<ISlider id="base-volume" ariaLabel="Volume" v-model:value={volume.value} />
							</span>
						) : null}
						{hasPrint.value ? (
							<a role="link" tabindex="0" aria-disabled="true">
								Print
							</a>
						) : null}
						<a>Not a link</a>
						<button type="button" tabindex="-1">
							Clear
						</button>
						<button type="button">Copy</button>
					</IToolbarBase>
				) : null}
			</div>
			<button type="button" data-test="after">
				After
			</button>
			<button
				type="button"
				data-test="there"
				onClick={() => {
					isThere.value = !isThere.value;
				}}
			>
				Take the bar away or bring it back
			</button>
			<button
				type="button"
				data-test="print"
				onClick={() => {
					hasPrint.value = !hasPrint.value;
				}}
			>
				Add or remove Print
			</button>
			<div id="base-editor">The editor</div>
		</div>
	);
}
