import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";

// It's a picture of a page, so its form and its link go nowhere. The method is `dialog`, which sends
// nothing outside a `<dialog>`, since Astro runs no client code that could cancel a form. A real one has
// `method="post"`, and its link goes back to the page people came from.
/**
 * A page of its own that asks, for Astro and wherever no script runs: a form that does it, and a link
 * back.
 *
 * @category Components/Overlays/Confirm Dialog
 */
export default function ConfirmDialogPage() {
	return (
		<section
			aria-labelledby="page-question"
			class="_display:flex _flex-direction:column _gap:md _max-width:[28rem]"
		>
			<div class="_display:flex _flex-direction:column _gap:xs">
				<h1
					id="page-question"
					class="_margin:0 _font-size:lg _font-weight:semibold _line-height:normal"
				>
					Delete Atlas?
				</h1>
				<p class="_margin:0 _font-size:sm">
					This deletes the project and its 12 files for everyone. You can't undo it.
				</p>
			</div>
			<form method="dialog" class="_display:flex _flex-wrap:wrap _gap:sm">
				<IButton href="#page-question" variant="outline" label="Keep project" />
				<IButton type="submit" color="error" label="Delete project" />
			</form>
		</section>
	);
}
