import { computed, nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IList from "../styled/IList.uf.tsx";

const FILES = [
	"Budget.xlsx",
	"Contract.pdf",
	"Drawings.zip",
	"Engine.svg",
	"Invoice.pdf",
	"Minutes.docx",
	"Notes.md",
	"Offer.pdf",
].map((label) => ({ id: label, label, href: `#${label}` }));
/** How many files each load brings, and how long this pretend server takes, in milliseconds. */
const PAGE_SIZE = 3;
const SERVER_DELAY = 500;

/**
 * Files that load three at a time. "Load more" moves focus to the first new row, and the line beside
 * it says how many there are. When people have moved on to something else by the time the rows come,
 * their focus stays there.
 *
 * @category Components/Data Display/List
 */
export default function ListMore() {
	const count = ref(PAGE_SIZE);
	const loading = ref(false);
	const files = computed(() => FILES.slice(0, count.value));

	async function loadMore() {
		const first = count.value;
		const pressed = document.activeElement;
		loading.value = true;
		await new Promise((resolve) => {
			setTimeout(resolve, SERVER_DELAY);
		});
		const stayed = document.activeElement === pressed;
		loading.value = false;
		count.value = Math.min(first + PAGE_SIZE, FILES.length);
		// The new rows have to be in the page before one of them can take focus.
		await nextTick();
		if (stayed) {
			document.querySelectorAll<HTMLElement>("#list-more-files a")[first]?.focus();
		}
	}

	return (
		<section class="_width:[100%]">
			<h3
				id="list-more-heading"
				class="_margin:0 _padding-inline:[0.75rem] _font-size:md _font-weight:semibold"
			>
				Files
			</h3>
			<IList id="list-more-files" items={files.value} ariaLabelledby="list-more-heading" />
			<div class="_display:flex _align-items:center _gap:sm _min-height:[2rem] _padding:[0.75rem_0.75rem_0]">
				<p role="status" class="_margin:0 _font-size:sm">
					{`${count.value} of ${FILES.length} files`}
				</p>
				{count.value < FILES.length ? (
					<IButton
						size="sm"
						variant="outline"
						label="Load more"
						loading={loading.value}
						onClick={loadMore}
					/>
				) : null}
			</div>
		</section>
	);
}
