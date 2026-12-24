import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

const variants = ["solid", "outline"] as const;

// Room below the buttons, so their menus open on their own side in a small frame too.
/**
 * A split button: Save, and a menu of more ways to save, in `solid` and in `outline`. The menu's
 * button has a name of its own, which says what the menu holds.
 *
 * @category Components/Forms/Field Group
 */
export default function FieldGroupSplitButton() {
	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:lg _padding-bottom:[8rem]">
			{variants.map((variant) => (
				<IFieldGroup key={variant} label="Save">
					<IButton variant={variant} color="primary" label="Save" />
					<IButton
						variant={variant}
						color="primary"
						iconOnly={true}
						label="More ways to save"
						popovertarget={`save-${variant}`}
						ariaHaspopup="menu"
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
									<path d="m6 9 6 6 6-6" />
								</svg>
							),
						}}
					</IButton>
					<IDropdownMenu id={`save-${variant}`}>
						<IDropdownMenuItem>Save a copy</IDropdownMenuItem>
						<IDropdownMenuItem>Save as a template</IDropdownMenuItem>
					</IDropdownMenu>
				</IFieldGroup>
			))}
		</div>
	);
}
