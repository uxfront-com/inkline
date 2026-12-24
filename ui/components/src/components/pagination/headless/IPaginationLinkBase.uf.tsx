import ILinkBase from "../../link/headless/ILinkBase.uf.tsx";
import type { PaginationLinkBaseProps } from "../types.ts";

// One control of a Pagination with an address of its own: Inkline's Link, which works before any script
// runs.
//
// Disabled, it has no `href`, which is how HTML turns a link off. The role and the `tabindex` keep it a
// link that can hold focus, so people who follow Next to the last page don't lose their place.
//
// `disabled` has no default here. With one, Qwik doesn't pass a later change on to the Link.
export default function IPaginationLinkBase({
	kind,
	page,
	label,
	ariaLabel,
	href,
	current = false,
	disabled,
}: PaginationLinkBaseProps) {
	return (
		<ILinkBase
			href={disabled ? undefined : href}
			role={disabled ? "link" : undefined}
			tabindex={disabled ? 0 : undefined}
			aria-disabled={disabled ? "true" : undefined}
			aria-label={ariaLabel}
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
		</ILinkBase>
	);
}
