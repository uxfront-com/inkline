import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISlider from "../styled/ISlider.uf.tsx";

/**
 * A disabled Slider that says why, and an invalid one, whose message goes once the value is low
 * enough.
 *
 * @category Components/Forms/Slider
 */
export default function SliderStates() {
	const brightness = ref(40);
	const battery = ref(95);
	return (
		<div class="_display:flex _flex-direction:column _gap:lg _width:full _max-width:[24rem] _font-size:sm">
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="states-brightness" class="_font-weight:medium">
					Brightness
				</label>
				<ISlider
					id="states-brightness"
					valueText="40%"
					disabled={true}
					ariaDescribedby="states-brightness-hint"
					v-model:value={brightness.value}
				/>
				<p id="states-brightness-hint" class="_margin:0 _color:text-weak">
					Your screen sets it, from the light in the room.
				</p>
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<div class="_display:flex _justify-content:[space-between] _gap:sm">
					<label for="states-battery" class="_font-weight:medium">
						Battery limit
					</label>
					<span class="_font-variant-numeric:tabular-nums">{`${String(battery.value)}%`}</span>
				</div>
				<ISlider
					id="states-battery"
					valueText={`${String(battery.value)}%`}
					ariaInvalid={battery.value > 80}
					ariaDescribedby={battery.value > 80 ? "states-battery-error" : undefined}
					v-model:value={battery.value}
				/>
				{battery.value > 80 ? (
					<p id="states-battery-error" class="_margin:0 _color:error _dark:color:error-300">
						Pick 80% or less
					</p>
				) : null}
			</div>
		</div>
	);
}
