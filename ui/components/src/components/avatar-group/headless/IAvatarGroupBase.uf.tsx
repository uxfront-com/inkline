import {
	computed,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	useId,
	useTemplateRef,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IAvatarBase from "../../avatar/headless/IAvatarBase.uf.tsx";
import IPopoverBase from "../../popover/headless/IPopoverBase.uf.tsx";
import { keepFocus } from "../focus";
import { avatarGroupView, countLabel, fillCount } from "../people";
import type { AvatarGroupBaseProps, AvatarGroupPerson } from "../types.ts";

// A named list of Avatars, then a count of the people who don't show. The list is a `<ul>` with an
// `<li>` per face, so screen readers say who's there and how many show, like "Team, list, 5 items".
// `role="list"` keeps it a list in Safari, which drops the role from a list without bullets. The count
// comes after the list and not in it, and its button opens a Popover with the hidden people's names.
//
// The first face has the highest level, so a stylesheet can put it on top while the markup, the
// screen and `Tab` keep the people's order.
//
// The group never changes its people. When the one that has focus leaves, `focus.ts` moves focus to
// what's now in its place. The name and the description land on the list, and every other attribute on
// the root. On Astro, which runs no client code, the panel still opens, through `popovertarget`.
export default function IAvatarGroupBase({
	people,
	label,
	ariaLabelledby,
	ariaDescribedby,
	max = 5,
	total,
	countHref,
	plain = false,
	personLabel = "+{count} more person",
	peopleLabel = "+{count} more people",
	restLabel = "and {count} more",
	closeLabel = "Close",
	size,
}: AvatarGroupBaseProps) {
	const slots = defineSlots<{
		/** Draws one face your way, like in your router's link. It keeps its place and its level. */
		person?(props: { person: AvatarGroupPerson }): Element;
		/**
		 * Replaces the panel the count opens. Give yours the `id`, and `popover`. It gets nothing that
		 * changes, like the hidden people, since Solid would draw an open panel again and close it.
		 */
		popup?(props: { id: string }): Element;
	}>();
	const id = useId();
	const root = useTemplateRef<HTMLDivElement>();
	const view = computed(() => avatarGroupView(people, max, total));
	const title = computed(() => countLabel(view.value.count, personLabel, peopleLabel));
	let stop: (() => void) | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		stop = keepFocus(el);
		if (isDev) {
			if (!label && !ariaLabelledby) {
				console.warn(
					"[IAvatarGroup] has no name, so screen readers can't say who its people are: give it a label, or ariaLabelledby.",
					el,
				);
			}
		}
	});
	onUnmounted(() => stop?.());

	return (
		<div ref={root} data-size={size}>
			<ul
				data-slot="list"
				role="list"
				aria-label={label}
				aria-labelledby={ariaLabelledby}
				aria-describedby={ariaDescribedby}
			>
				{view.value.shown.map((person, index) => (
					<li
						key={person.value}
						data-slot="item"
						style={{ "--avatar-group--level": String(view.value.shown.length - index) }}
					>
						{slots.person?.({ person }) ??
							(person.href ? (
								<a data-slot="link" href={person.href}>
									<IAvatarBase
										alt={person.name}
										src={person.src}
										srcset={person.srcset}
										initials={person.initials}
										status={person.status}
										statusLabel={person.statusLabel}
									/>
								</a>
							) : (
								<IAvatarBase
									alt={person.name}
									src={person.src}
									srcset={person.srcset}
									initials={person.initials}
									status={person.status}
									statusLabel={person.statusLabel}
								/>
							))}
					</li>
				))}
			</ul>
			{view.value.count > 0 ? (
				countHref ? (
					<a data-slot="count" href={countHref} aria-label={title.value}>
						{`+${view.value.count}`}
					</a>
				) : plain ? (
					// An image, since plain text can't take a name.
					<span data-slot="count" role="img" aria-label={title.value}>
						{`+${view.value.count}`}
					</span>
				) : (
					<button
						data-slot="count"
						type="button"
						popovertarget={`${id}-people`}
						aria-haspopup="dialog"
						aria-label={title.value}
					>
						{`+${view.value.count}`}
					</button>
				)
			) : null}
			{view.value.count > 0 && !countHref && !plain
				? (slots.popup?.({ id: `${id}-people` }) ?? (
						<IPopoverBase id={`${id}-people`} title={title.value} closeLabel={closeLabel}>
							<ul data-slot="rows" role="list">
								{view.value.hidden.map((person) => (
									<li key={person.value} data-slot="row">
										{person.href ? <a href={person.href}>{person.name}</a> : person.name}
									</li>
								))}
								{view.value.rest > 0 ? (
									<li data-slot="rest">{fillCount(restLabel, view.value.rest)}</li>
								) : null}
							</ul>
						</IPopoverBase>
					))
				: null}
		</div>
	);
}
