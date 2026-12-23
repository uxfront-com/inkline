import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ITextarea from "../../textarea/styled/ITextarea.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

const fields = [
	{ id: "name", label: "Full name", autocomplete: "name", type: "text" },
	{ id: "email", label: "Email address", autocomplete: "email", type: "email" },
	{ id: "phone", label: "Phone number", autocomplete: "tel", type: "tel" },
	{ id: "street", label: "Street and number", autocomplete: "address-line1", type: "text" },
	{
		id: "apartment",
		label: "Apartment or floor (optional)",
		autocomplete: "address-line2",
		type: "text",
	},
	{ id: "city", label: "City", autocomplete: "address-level2", type: "text" },
	{ id: "postal-code", label: "Postal code", autocomplete: "postal-code", type: "text" },
	{ id: "country", label: "Country", autocomplete: "country-name", type: "text" },
] as const;

// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A form that's taller than a phone's screen. Its first field is at the top, so the drawer opens at
 * its start, and its actions stay in view.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerContent() {
	const open = ref(false);

	function hide() {
		open.value = false;
	}

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				variant="outline"
				label="Add an address"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDrawer
				id="content-address"
				title="Delivery address"
				description="Where we send your order, and who to call about it."
				open={open.value}
				onClose={() => hide()}
			>
				{{
					default: () => (
						<div class="_display:flex _flex-direction:column _gap:md">
							{fields.map((field) => (
								<div key={field.id} class="_display:flex _flex-direction:column _gap:xs">
									<label for={`content-${field.id}`} class="_font-size:sm _font-weight:medium">
										{field.label}
									</label>
									<IInput
										id={`content-${field.id}`}
										type={field.type}
										autocomplete={field.autocomplete}
									/>
								</div>
							))}
							<div class="_display:flex _flex-direction:column _gap:xs">
								<label for="content-note" class="_font-size:sm _font-weight:medium">
									Note for the driver (optional)
								</label>
								<ITextarea id="content-note" />
							</div>
						</div>
					),
					actions: () => (
						<>
							<IButton variant="outline" label="Cancel" onClick={() => hide()} />
							<IButton color="primary" label="Save address" onClick={() => hide()} />
						</>
					),
				}}
			</IDrawer>
		</div>
	);
}
