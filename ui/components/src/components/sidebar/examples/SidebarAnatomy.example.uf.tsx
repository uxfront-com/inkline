import "virtual:styleframe.css";
import "./SidebarAnatomy.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import { ICONS } from "./content";

// The diagram pictures the list in the doc comment, so the stage is `inert` and every marker is
// `aria-hidden`. `SidebarAnatomy.css` keeps the sidebar as a wide screen shows it, at any width.
/**
 * The parts of a sidebar that folds, with the current page in a group.
 *
 * 1. **Container** — The root, a `<nav>` with a name. It's as tall as its parent, and never taller than the screen, and a line at its edge sets it apart from the page.
 * 2. **Fold button** — Optional. It folds the sidebar to a rail of icons and opens it again.
 * 3. **Header** — Optional. The app's name, or a switch between workspaces.
 * 4. **Heading** — Optional. The name of a section, over its list.
 * 5. **Link** — A page of your app, with an icon and a label.
 * 6. **Badge** — Optional. A short count or status, with its meaning for screen readers.
 * 7. **Action** — Optional. A button beside a link, like "More for Inbox".
 * 8. **Group** — A button that opens and closes the links under it, with an arrow that shows which it is.
 * 9. **Current page** — The link to this page, with a bar at its start.
 * 10. **Footer** — Optional. The account, or a link to your help.
 * 11. **Focus ring** — A 2px outline around the link or button that has keyboard focus.
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarAnatomy() {
	return (
		<div
			inert
			class="_position:relative _box-sizing:[border-box] _width:[23rem] _max-width:[100%] _padding-inline:[2.5rem] _padding-block:[1rem]"
		>
			<div class="sidebar-anatomy">
				<ISidebar
					id="anatomy"
					label="Workspace"
					items={[
						{
							heading: "Workspace",
							items: [
								{ id: "inbox", label: "Inbox", href: "#inbox" },
								{
									id: "reports",
									label: "Reports",
									children: [
										{
											id: "sales",
											label: "Sales",
											href: "#sales",
											badge: "2",
											badgeLabel: "2 drafts",
										},
										{ id: "costs", label: "Costs", href: "#costs" },
									],
								},
							],
						},
					]}
					current="#sales"
					collapsible={true}
					drawer={false}
					size="lg"
				>
					{{
						header: () => (
							<span class="_display:flex _align-items:center _gap:sm _padding-inline:sm _font-weight:semibold">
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
									<path d={ICONS.logo} />
								</svg>
								<span data-slot="label">Acme</span>
							</span>
						),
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
						action: (scope) => (
							<button type="button" aria-label={`More for ${scope.item.label}`}>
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
									<path d={ICONS.more} />
								</svg>
							</button>
						),
						footer: () => (
							<span class="_display:flex _align-items:center _gap:sm _padding-inline:sm _font-weight:semibold">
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
									<path d={ICONS.person} />
								</svg>
								<span data-slot="label">Ana Pop</span>
							</span>
						),
					}}
				</ISidebar>
			</div>
			<span
				aria-hidden="true"
				data-anatomy="1"
				class="_position:absolute _inset-inline-end:[0] _top:[1.25rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					1
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="2"
				class="_position:absolute _inset-inline-start:[0] _top:[2.75rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					2
				</span>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="3"
				class="_position:absolute _inset-inline-end:[0] _top:[2.75rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					3
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="4"
				class="_position:absolute _inset-inline-start:[0] _top:[7rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					4
				</span>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="5"
				class="_position:absolute _inset-inline-start:[0] _top:[9.75rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					5
				</span>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="6"
				class="_position:absolute _inset-inline-end:[0] _top:[15.625rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					6
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="7"
				class="_position:absolute _inset-inline-end:[0] _top:[9.75rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					7
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="8"
				class="_position:absolute _inset-inline-start:[0] _top:[12.8125rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					8
				</span>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="9"
				class="_position:absolute _inset-inline-start:[0] _top:[15.625rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					9
				</span>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
			</span>
			<span
				aria-hidden="true"
				data-anatomy="10"
				class="_position:absolute _inset-inline-end:[0] _top:[23.125rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					10
				</span>
			</span>
			<span
				aria-hidden="true"
				data-anatomy="11"
				class="_position:absolute _inset-inline-end:[0] _top:[18.75rem] _margin-top:[-0.625rem] _display:flex _align-items:center"
			>
				<span class="_width:[1.5rem] _height:[0] _border-width:[0] _border-top-width:[1px] _border-style:solid _border-color:text" />
				<span class="_display:flex _align-items:center _justify-content:center _flex-shrink:[0] _width:[1.25rem] _height:[1.25rem] _border-width:[1px] _border-style:solid _border-color:text _border-radius:full _background-color:text _color:background _font-size:2xs _font-weight:semibold _line-height:[1] _font-variant-numeric:tabular-nums">
					11
				</span>
			</span>
		</div>
	);
}
