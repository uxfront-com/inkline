import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IContextMenu from "../styled/IContextMenu.uf.tsx";

// Room below the board, so a menu fits in a small frame too.
/**
 * A board with cards on it. The board is one area, and its list of cards is another inside it, so a card
 * opens the card's menu and the rest of the board opens the board's.
 *
 * @category Components/Overlays/Context Menu
 */
export default function ContextMenuNested() {
	const cards = ["Write the brief", "Draw the icons", "Test on a phone", "Tell the team"];
	const card = ref("");
	const ran = ref("");
	const run = (action: string, name: string) => {
		ran.value = `You ran ${action} on ${name}`;
	};

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:sm _padding-bottom:[6rem]">
			<section
				id="board"
				data-context-value="Launch"
				aria-labelledby="board-title"
				class="_box-sizing:[border-box] _width:full _max-width:[28rem] _padding:[1rem] _border-width:thin _border-style:solid _border-color:gray-500 _border-radius:md"
			>
				<div class="_display:flex _align-items:center _justify-content:space-between _gap:sm _margin-bottom:sm">
					<p id="board-title" class="_margin:0 _font-weight:semibold">
						Launch
					</p>
					<IButton
						popovertarget="board-actions"
						ariaHaspopup="menu"
						variant="outline"
						size="sm"
						label="Board actions"
					/>
					<IDropdownMenu id="board-actions">
						<IDropdownMenuItem onSelect={() => run("Add card", "Launch")}>
							Add card
						</IDropdownMenuItem>
						<IDropdownMenuItem onSelect={() => run("Rename board", "Launch")}>
							Rename board
						</IDropdownMenuItem>
					</IDropdownMenu>
				</div>
				<ul
					id="board-cards"
					class="_display:flex _flex-direction:column _gap:xs _margin:0 _padding:0 _list-style:none"
				>
					{cards.map((name, index) => (
						<li
							key={name}
							data-context-value={name}
							class="_display:flex _align-items:center _gap:sm _box-sizing:[border-box] _min-height:[2.75rem] _padding-inline:[0.75rem] _padding-block:[0.25rem] _border-radius:md _font-size:sm _border-width:thin _border-style:solid _border-color:gray-500"
						>
							<span class="_flex-grow:[1] _min-width:[0]">{name}</span>
							<IButton
								id={`card-actions-${index}-trigger`}
								popovertarget={`card-actions-${index}`}
								ariaHaspopup="menu"
								variant="ghost"
								size="sm"
								iconOnly={true}
								label={`More actions for ${name}`}
							>
								{{
									leading: () => (
										<svg
											viewBox="0 0 24 24"
											width="1em"
											height="1em"
											fill="none"
											stroke="currentColor"
											stroke-width="2"
											stroke-linecap="round"
											stroke-linejoin="round"
										>
											<circle cx="12" cy="12" r="1" />
											<circle cx="19" cy="12" r="1" />
											<circle cx="5" cy="12" r="1" />
										</svg>
									),
								}}
							</IButton>
							<ITooltip
								trigger={`card-actions-${index}-trigger`}
								type="label"
								label={`More actions for ${name}`}
							/>
							<IDropdownMenu id={`card-actions-${index}`}>
								<IDropdownMenuItem onSelect={() => run("Edit card", name)}>
									Edit card
								</IDropdownMenuItem>
								<IDropdownMenuItem onSelect={() => run("Archive card", name)}>
									Archive card
								</IDropdownMenuItem>
							</IDropdownMenu>
						</li>
					))}
				</ul>
			</section>
			<IContextMenu
				id="card-menu"
				area="board-cards"
				label="Card actions"
				onOpen={(value: string) => {
					card.value = value;
				}}
			>
				<IDropdownMenuItem onSelect={() => run("Edit card", card.value)}>
					Edit card
				</IDropdownMenuItem>
				<IDropdownMenuItem onSelect={() => run("Archive card", card.value)}>
					Archive card
				</IDropdownMenuItem>
			</IContextMenu>
			<IContextMenu id="board-menu" area="board" label="Board actions">
				<IDropdownMenuItem onSelect={() => run("Add card", "Launch")}>Add card</IDropdownMenuItem>
				<IDropdownMenuItem onSelect={() => run("Rename board", "Launch")}>
					Rename board
				</IDropdownMenuItem>
			</IContextMenu>
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{ran.value}
			</p>
		</div>
	);
}
