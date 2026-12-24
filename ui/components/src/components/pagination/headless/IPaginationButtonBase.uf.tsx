import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import type { PaginationButtonBaseProps } from "../types.ts";

// One control of a Pagination that changes the page in place: Inkline's Button. The Pagination around it
// hears the press and reads `data-page`, so it has no event of its own.
//
// Disabled, it can still be focused. People who press Next until the last page still have their focus
// on it.
//
// `disabled` has no default here. With one, Qwik doesn't pass a later change on to the Button.
export default function IPaginationButtonBase({
	kind,
	page,
	label,
	ariaLabel,
	current = false,
	disabled,
}: PaginationButtonBaseProps) {
	return (
		<IButtonBase
			disabled={disabled}
			focusableWhenDisabled={true}
			ariaLabel={ariaLabel}
			aria-current={current ? "page" : undefined}
			data-kind={kind}
			data-page={page}
		>
			{kind === "previous" ? (
				<svg
					data-slot="icon"
					viewBox="0 0 16 16"
					width="16"
					height="16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="m10 4-4 4 4 4" />
				</svg>
			) : null}
			<span>{label}</span>
			{kind === "next" ? (
				<svg
					data-slot="icon"
					viewBox="0 0 16 16"
					width="16"
					height="16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="m6 4 4 4-4 4" />
				</svg>
			) : null}
		</IButtonBase>
	);
}
