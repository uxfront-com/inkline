import "virtual:styleframe.css";
import "./AppLayoutExample.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavbar from "../../navbar/styled/INavbar.uf.tsx";
import { ICONS } from "../../sidebar/examples/content";
import ISidebar from "../../sidebar/styled/ISidebar.uf.tsx";
import IAppLayout from "../styled/IAppLayout.uf.tsx";
import { FEW_LINES, ITEMS, SECTIONS } from "./content";

// `scroll`, `footerAnchor`, `skipLabel` and `asideLabel` keep their defaults, since the preview has a control
// only for a prop the example leaves alone.
/**
 * Every part, around a page. Set `scroll` to `content` and the page scrolls inside a frame as tall as
 * its box. Set `footerAnchor` to `frame` and the footer goes across the bottom.
 *
 * @category Components/Layout/App Layout
 */
export default function AppLayoutPlayground() {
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
						<ISidebar
							id="playground"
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
										id={`playground-${section.toLowerCase()}`}
										class="_font-size:lg _font-weight:semibold"
									>
										{section}
									</h2>
									{FEW_LINES.map((line) => (
										<p key={line}>
											A line about {section.toLowerCase()}, with{" "}
											<a href={`#playground-${section.toLowerCase()}`}>a link to its heading</a>.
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
