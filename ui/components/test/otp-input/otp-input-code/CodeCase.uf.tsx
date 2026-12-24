// A plain field for `code.ts` to follow, with none of the component around it: the root says how long
// the code is, and the `<input>` what it's made of.
export default function CodeCase() {
	return (
		<div data-length="6">
			<label for="plain-code">Code</label>
			<input id="plain-code" data-slot="control" type="text" inputmode="numeric" />
		</div>
	);
}
