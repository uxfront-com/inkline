import "virtual:styleframe.css";
import "./AppLayoutExample.css";
import "./AppLayoutSmallScreen.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavbar from "../../navbar/styled/INavbar.uf.tsx";
import { ICONS } from "../../sidebar/examples/content";
import ISidebar from "../../sidebar/styled/ISidebar.uf.tsx";
import IAppLayout from "../styled/IAppLayout.uf.tsx";
import { FEW_LINES, ITEMS, SECTIONS } from "./content";

/**
 * A phone's frame, at any width of the window: one column, in the order of the code, with the end panel
 * under the content. The Sidebar's links stay in the page, with `drawer` off, so every one is in reach
 * before any script runs.
 *
 * @category Components/Layout/App Layout
 */
export default function AppLayoutSmallScreen() {
	return (
		<div class="app-layout-example app-layout-small-screen">
			<IAppLayout class="app-layout-box app-layout-small" asideLabel="Details">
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
						<ISidebar
							id="small-screen"
							label="Workspace"
							items={ITEMS}
							current="#inbox"
							drawer={false}
						>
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
										id={`small-screen-${section.toLowerCase()}`}
										class="_font-size:lg _font-weight:semibold"
									>
										{section}
									</h2>
									{FEW_LINES.map((line) => (
										<p key={line}>
											A line about {section.toLowerCase()}, with{" "}
											<a href={`#small-screen-${section.toLowerCase()}`}>a link to its heading</a>.
										</p>
									))}
								</section>
							))}
						</div>
					),
					aside: () => (
						<div class="_display:grid _gap:sm _padding:md">
							<h2 class="_margin:[0] _font-size:md _font-weight:semibold">Details</h2>
							<p>What supports the page goes here, like the order people picked.</p>
						</div>
					),
					footer: () => (
						<div class="_padding-x:md _padding-y:sm _border-width:[0] _border-top-width:thin _border-style:solid _border-color:gray-300">
							<a href="#terms">Terms</a>
						</div>
					),
				}}
			</IAppLayout>
		</div>
	);
}
