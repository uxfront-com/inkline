// A harness for `src/floating/position.ts`, which needs no component: a reference, and a floating
// element that holds an arrow. The spec makes the floating element a popover and places it.
export default function PositionCase() {
	return (
		<div>
			<div
				data-testid="reference"
				style="position: fixed; left: 200px; top: 200px; width: 100px; height: 40px"
			/>
			<div
				data-testid="floating"
				style="box-sizing: border-box; width: 160px; height: 30px; padding: 0; border: 1px solid; border-radius: 10px; overflow: visible"
			>
				<div data-testid="arrow" style="position: absolute; width: 12px; height: 12px" />
			</div>
		</div>
	);
}
