import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

const sides = [
	{ side: "start", label: "Start" },
	{ side: "end", label: "End" },
	{ side: "top", label: "Top" },
	{ side: "bottom", label: "Bottom" },
] as const;

const changes = [
	{ title: "Dark mode", text: "Pick it under Settings, or let the app follow your system's." },
	{ title: "Faster search", text: "Results show as you type, even in projects with many files." },
	{
		title: "Shared folders",
		text: "Invite people to one folder, without the rest of the project.",
	},
	{ title: "Comments on images", text: "Click a spot on an image to leave a comment right there." },
	{ title: "Weekly summary", text: "Get an email on Monday with what changed the week before." },
	{ title: "Keyboard shortcuts", text: "Press ? on any page to see the ones that work there." },
	{
		title: "Bigger uploads",
		text: "Files can now be up to 2 GB, and an upload survives a reload.",
	},
	{ title: "Version history", text: "Go back to any version of a file from the last 90 days." },
	{ title: "Guest access", text: "Guests can now comment, and you choose which files they see." },
];

// The only control in the body is a link at its end, so the sentence at the top takes the focus with
// `data-autofocus`, and each drawer opens at its start.
//
// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A button for each edge, and the drawer it opens there, with content longer than a phone's screen.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerSides() {
	const open = ref("");

	function show(side: string) {
		open.value = side;
	}

	function hide() {
		open.value = "";
	}

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-content:center _gap:sm _min-height:[26rem]">
			{sides.map((edge) => (
				<div key={edge.side}>
					<IButton variant="outline" label={edge.label} onClick={() => show(edge.side)} />
					<IDrawer
						id={`sides-${edge.side}`}
						title="What's new"
						side={edge.side}
						open={open.value === edge.side}
						onClose={() => hide()}
					>
						{{
							default: () => (
								<div class="_display:flex _flex-direction:column _gap:md">
									<p tabindex="-1" data-autofocus="" class="_margin:[0]">
										Version 2.4 is out, with nine changes.
									</p>
									{changes.map((change) => (
										<section key={change.title}>
											<h3 class="_margin:[0] _font-size:md _font-weight:semibold">
												{change.title}
											</h3>
											<p class="_margin:[0]">{change.text}</p>
										</section>
									))}
									<p class="_margin:[0]">
										<a href="#releases">Read every release</a>
									</p>
								</div>
							),
							actions: () => <IButton label="Done" onClick={() => hide()} />,
						}}
					</IDrawer>
				</div>
			))}
		</div>
	);
}
