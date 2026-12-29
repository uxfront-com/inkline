// A harness parent: the page that asks, with a form and a link that go somewhere.
import IButton from "../../../src/components/button/styled/IButton.uf.tsx";

export default function ConfirmDialogPageCase() {
	return (
		<section aria-labelledby="page-question">
			<h1 id="page-question">Delete Atlas?</h1>
			<p>This deletes the project and its 12 files for everyone. You can't undo it.</p>
			<form method="post" action="/projects/atlas/delete">
				<IButton href="/projects/atlas" variant="outline" label="Keep project" />
				<IButton type="submit" color="error" label="Delete project" />
			</form>
		</section>
	);
}
