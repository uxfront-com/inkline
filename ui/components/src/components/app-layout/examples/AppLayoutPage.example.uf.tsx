import "virtual:styleframe.css";
import "./AppLayoutExample.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavbar from "../../navbar/styled/INavbar.uf.tsx";
import { ICONS } from "../../sidebar/examples/content";
import ISidebar from "../../sidebar/styled/ISidebar.uf.tsx";
import IAppLayout from "../styled/IAppLayout.uf.tsx";
import { ITEMS, LINES, SECTIONS } from "./content";

/**
 * The page scrolls under a Navbar that stays, and each link goes to a heading, which shows below the
 * bar. The side panel stays beside it. A page in an embed never scrolls, so the frame is at its full
 * height there: open the example in a tab of its own, in a window shorter than it.
 *
 * @category Components/Layout/App Layout
 */
export default function AppLayoutPage() {
	return (
		<div class="app-layout-example">
			<IAppLayout class="app-layout-box">
				{{
					header: () => (
						<INavbar position="sticky">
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
						<ISidebar id="page" label="Workspace" items={ITEMS} current="#inbox" drawer={false}>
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
										id={`page-${section.toLowerCase()}`}
										class="_font-size:lg _font-weight:semibold"
									>
										{section}
									</h2>
									{LINES.map((line) => (
										<p key={line}>
											A line about {section.toLowerCase()}, with{" "}
											<a href={`#page-${section.toLowerCase()}`}>a link to its heading</a>.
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
