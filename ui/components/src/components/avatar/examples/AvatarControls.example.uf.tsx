import "virtual:styleframe.css";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IAvatar from "../styled/IAvatar.uf.tsx";
import { grace } from "./photos";

// The control is a square box around the round avatar, so all of it is there to press, 48px each way.
// Room below the button, so its menu opens on its own side in a small frame too.
/**
 * A link to someone's profile and the button of an account menu, each around an avatar that names it.
 *
 * @category Components/Data Display/Avatar
 * @requires interactivity
 */
export default function AvatarControls() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:lg _padding-bottom:[10rem]">
			<a
				href="#grace-hopper"
				class="_display:inline-flex _padding:[0.25rem] _border-width:[0] _border-radius:lg _background:[transparent] _cursor:pointer"
			>
				<IAvatar src={grace} alt="Grace Hopper" initials="GH" />
			</a>
			<button
				type="button"
				popovertarget="avatar-account"
				aria-haspopup="menu"
				class="_display:inline-flex _padding:[0.25rem] _border-width:[0] _border-radius:lg _background:[transparent] _cursor:pointer"
			>
				<IAvatar alt="Account, Ada Lovelace" initials="AL" color="primary" />
			</button>
			<IDropdownMenu id="avatar-account">
				<IDropdownMenuItem>Your profile</IDropdownMenuItem>
				<IDropdownMenuItem>Settings</IDropdownMenuItem>
				<IDropdownMenuItem>Sign out</IDropdownMenuItem>
			</IDropdownMenu>
		</div>
	);
}
