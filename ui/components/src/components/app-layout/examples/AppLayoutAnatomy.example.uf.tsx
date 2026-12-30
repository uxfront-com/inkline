import "virtual:styleframe.css";
import "./AppLayoutExample.css";
import "./AppLayoutAnatomy.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavbar from "../../navbar/styled/INavbar.uf.tsx";
import { ICONS } from "../../sidebar/examples/content";
import ISidebar from "../../sidebar/styled/ISidebar.uf.tsx";
import IAppLayout from "../styled/IAppLayout.uf.tsx";
import { ITEMS } from "./content";

const SECTIONS: Array<string> = ["Delivery"];
const LINES: Array<number> = [0, 1];

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. Its stylesheet shows the skip link as it is with focus, and draws each part's box. The
// markers of the five parts are inside them, so each stays on its part when a small screen stacks them.
// The stage is `ltr`, since its English names read left to right on any page.
/**
 * The parts, around a Navbar, a Sidebar and a page. The dashed lines are the parts' boxes, which draw
 * nothing themselves, and the skip link shows as it does with focus.
 *
 * 1. **Frame** — The root, a `<div>`. It places the parts and decides what scrolls.
 * 2. **Skip link** — A link to the content. People see it once it has focus.
 * 3. **Header** — Optional. Your Navbar, across the top.
 * 4. **Sidebar** — Optional. Your Sidebar, at the start.
 * 5. **Main** — The page, in the frame's `<main>`.
 * 6. **End panel** — Optional. An `<aside>` at the far side, for what supports the page.
 * 7. **Footer** — Optional. A `<footer>`, under the content or across the bottom.
 * 8. **Focus ring** — An outline around the skip link, and around a content that scrolls, while it has keyboard focus.
 *
 * @category Components/Layout/App Layout
 */
export default function AppLayoutAnatomy() {
	return (
		<div class="_display:flex _justify-content:center">
			<div
				inert
				dir="ltr"
				class="_width:[46rem] _max-width:[100%] _padding-y:[2.5rem] _padding-x:[1.75rem]"
			>
				<div class="_position:relative">
					<IAppLayout class="app-layout-box app-layout-anatomy" asideLabel="Details">
						{{
							header: () => (
								<>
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
									<span
										aria-hidden="true"
										data-anatomy="3"
										class="_position:absolute _inset-inline-start:[50%] _top:[1.125rem] _display:flex"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											3
										</span>
									</span>
								</>
							),
							sidebar: () => (
								<>
									<ISidebar
										id="anatomy"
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
									<span
										aria-hidden="true"
										data-anatomy="4"
										class="_position:absolute _inset-inline-end:[0.75rem] _bottom:[0.75rem] _display:flex"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											4
										</span>
									</span>
								</>
							),
							default: () => (
								<>
									<span
										aria-hidden="true"
										data-anatomy="5"
										class="_position:absolute _inset-inline-end:[0.75rem] _top:[0.75rem] _display:flex"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											5
										</span>
									</span>
									<div class="_display:grid _gap:md _padding:md">
										{SECTIONS.map((section) => (
											<section key={section} class="_display:grid _gap:sm">
												<h2
													id={`anatomy-${section.toLowerCase()}`}
													class="_font-size:lg _font-weight:semibold"
												>
													{section}
												</h2>
												{LINES.map((line) => (
													<p key={line}>
														A line about {section.toLowerCase()}, with{" "}
														<a href={`#anatomy-${section.toLowerCase()}`}>a link to its heading</a>.
													</p>
												))}
											</section>
										))}
									</div>
								</>
							),
							aside: () => (
								<>
									<span
										aria-hidden="true"
										data-anatomy="6"
										class="_position:absolute _inset-inline-end:[0.75rem] _top:[0.75rem] _display:flex"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											6
										</span>
									</span>
									<div class="_display:grid _gap:sm _padding:md">
										<h2 class="_margin:[0] _font-size:md _font-weight:semibold">Details</h2>
										<p>What supports the page goes here, like the order people picked.</p>
									</div>
								</>
							),
							footer: () => (
								<>
									<span
										aria-hidden="true"
										data-anatomy="7"
										class="_position:absolute _inset-inline-end:[0.75rem] _top:[0.5rem] _display:flex"
									>
										<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
											7
										</span>
									</span>
									<div class="_padding-x:md _padding-y:sm _border-width:[0] _border-top-width:thin _border-style:solid _border-color:gray-300">
										<a href="#terms">Terms</a>
									</div>
								</>
							),
						}}
					</IAppLayout>
					<span
						aria-hidden="true"
						data-anatomy="1"
						class="_position:absolute _inset-inline-end:[-1.75rem] _top:[8rem] _display:flex _align-items:center"
					>
						<span class="_flex-shrink:[0] _width:[0.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							1
						</span>
					</span>
					<span
						aria-hidden="true"
						data-anatomy="2"
						class="_position:absolute _inset-inline-start:[2.5rem] _bottom:[calc(100%_-_0.5rem)] _flex-direction:column _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							2
						</span>
						<span class="_flex-shrink:[0] _width:[0] _height:[1.125rem] _border-width:[0] _border-inline-start-width:[1px] _border-style:solid _border-color:text" />
					</span>
					<span
						aria-hidden="true"
						data-anatomy="8"
						class="_position:absolute _inset-inline-start:[-1.75rem] _top:[1.125rem] _display:flex _align-items:center"
					>
						<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:text-inverted _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
							8
						</span>
						<span class="_flex-shrink:[0] _width:[0.75rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
					</span>
				</div>
			</div>
		</div>
	);
}
