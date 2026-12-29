import "virtual:styleframe.css";
import ISplitter from "../styled/ISplitter.uf.tsx";

/**
 * The three colors of the handle. `neutral` follows the theme, and `light` and `dark` stay the same in both, so
 * each sits on a surface of its own.
 *
 * @requires interactivity
 * @category Components/Layout/Splitter
 */
export default function SplitterColors() {
	return (
		<div class="_display:grid _gap:md _width:full">
			<div class="_border-radius:md">
				<ISplitter color="neutral" label="List width, neutral">
					{{
						start: () => <p class="_margin:[0] _padding:md _font-size:sm">List, neutral</p>,
						end: () => <p class="_margin:[0] _padding:md _font-size:sm">Text</p>,
					}}
				</ISplitter>
			</div>
			<div class="_border-radius:md _background-color:white _color:black">
				<ISplitter color="light" label="List width, light">
					{{
						start: () => <p class="_margin:[0] _padding:md _font-size:sm">List, light</p>,
						end: () => <p class="_margin:[0] _padding:md _font-size:sm">Text</p>,
					}}
				</ISplitter>
			</div>
			<div class="_border-radius:md _background-color:gray-900 _color:white">
				<ISplitter color="dark" label="List width, dark">
					{{
						start: () => <p class="_margin:[0] _padding:md _font-size:sm">List, dark</p>,
						end: () => <p class="_margin:[0] _padding:md _font-size:sm">Text</p>,
					}}
				</ISplitter>
			</div>
		</div>
	);
}
