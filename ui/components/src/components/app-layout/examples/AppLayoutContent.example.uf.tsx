import "virtual:styleframe.css";
import "./AppLayoutExample.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavbar from "../../navbar/styled/INavbar.uf.tsx";
import { ICONS } from "../../sidebar/examples/content";
import ISidebar from "../../sidebar/styled/ISidebar.uf.tsx";
import IAppLayout from "../styled/IAppLayout.uf.tsx";
import { ITEMS, LINES, SECTIONS } from "./content";

/**
 * `scroll="content"` for a view that fills the screen, like a chat or a map: the frame is as tall as its
 * box, the header is always in view, and the content scrolls. It takes focus from the keyboard, so the
 * arrow keys scroll it.
 *
 * @category Components/Layout/App Layout
 */
export default function AppLayoutContent() {
	return (
		<div class="app-layout-example">
			<IAppLayout class="app-layout-box" scroll="content">
				{{
					header: () => (
						<INavbar>
							{{
								brand: () => (
									<a href="#home">
										<svg
											viewBox="0 0 20 20"
											width="20"
											height="20"
											fill="currentColor"
											aria-hidden="true"
										>
											<path d="M10 1 19 18H14L10 10 6 18H1Z" />
										</svg>
										Acme
									</a>
								),
								actions: () => (
									<ILink variant="standalone" color="neutral" label="Help" href="#help" />
								),
							}}
						</INavbar>
					),
					sidebar: () => (
						<ISidebar id="content" label="Workspace" items={ITEMS} current="#inbox" drawer={false}>
							{{
								icon: (scope) => (
									<svg
										viewBox="0 0 16 16"
										width="1.25em"
										height="1.25em"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d={ICONS[scope.item.id]} />
									</svg>
								),
							}}
						</ISidebar>
					),
					default: () => (
						<div class="_display:grid _gap:md _padding:md">
							{SECTIONS.map((section) => (
								<section key={section} class="_display:grid _gap:sm">
									<h2
										id={`content-${section.toLowerCase()}`}
										class="_font-size:lg _font-weight:semibold"
									>
										{section}
									</h2>
									{LINES.map((line) => (
										<p key={line}>
											A line about {section.toLowerCase()}, with{" "}
											<a href={`#content-${section.toLowerCase()}`}>a link to its heading</a>.
										</p>
									))}
								</section>
							))}
						</div>
					),
				}}
			</IAppLayout>
		</div>
	);
}
