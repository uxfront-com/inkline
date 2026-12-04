import "virtual:styleframe.css";
import IButton from "../styled/IButton.uf.tsx";

/** @category Components/Actions/Button */
export default function ButtonBlock() {
	return (
		<div class="_width:[100%]">
			<IButton label="Button" block={true} />
		</div>
	);
}
