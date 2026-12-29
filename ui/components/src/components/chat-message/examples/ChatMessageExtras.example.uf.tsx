import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";

/**
 * An attachment, folded reasoning and sources, as plain content. The attachment is a link whose name
 * has the file's type and size, and the reasoning is a `<details>`, so the keyboard opens it.
 * The links are `neutral`, which takes the bubble's own text color, so they're as readable as its words.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessageExtras() {
	return (
		<section
			aria-label="Conversation with Claude"
			class="_display:flex _flex-direction:column _gap:md _width:[100%] _max-width:[40rem] _margin-inline:[auto]"
		>
			<IChatMessage author="You" side="end" time="10:41">
				<p>Can people read this at arm's length?</p>
				<p>
					<ILink color="neutral" href="#poster.pdf">
						poster.pdf (240 KB)
					</ILink>
				</p>
			</IChatMessage>
			<IChatMessage author="Claude" time="10:42">
				<details class="_margin-bottom:sm">
					<summary>Reasoning</summary>
					<p>The title is 48pt and the dates are 14pt. Arm's length is about 70cm.</p>
				</details>
				<p>The title, yes. The dates are small, so I'd make them 24pt.</p>
				<p class="_margin-bottom:[0] _font-weight:semibold">Sources</p>
				<ul class="_margin-top:[0] _padding-inline-start:[1.25rem]">
					<li>
						<ILink
							color="neutral"
							href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"
						>
							Understanding contrast, W3C
						</ILink>
					</li>
				</ul>
			</IChatMessage>
		</section>
	);
}
