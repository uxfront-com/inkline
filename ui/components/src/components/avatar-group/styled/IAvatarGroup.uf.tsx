import { computed, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { avatarGroupRecipe } from "virtual:styleframe";

import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IPopover from "../../popover/styled/IPopover.uf.tsx";
import IAvatarGroupBase from "../headless/IAvatarGroupBase.uf.tsx";
import { avatarGroupView, countLabel, fillCount } from "../people";
import type { AvatarGroupPerson, AvatarGroupProps } from "../types.ts";

/**
 * The styled Avatar Group: the headless group with the theme's avatar group recipe, a styled `IAvatar`
 * for each face and an `IPopover` for the names of the people who don't show. The group sets every
 * face's size, shape and variant, so they overlap evenly. `data-size` and `data-shape` show the ones in
 * effect, `md` and `circle` by default.
 */
export default function IAvatarGroup({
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
	size = "md",
	shape = "circle",
	color = "neutral",
	variant = "soft",
}: AvatarGroupProps) {
	const slots = defineSlots<{
		/** Draws one face your way, like in your router's link. Give your Avatar the group's size and shape. */
		person?(props: { person: AvatarGroupPerson }): Element;
	}>();
	const view = computed(() => avatarGroupView(people, max, total));
	const title = computed(() => countLabel(view.value.count, personLabel, peopleLabel));

	return (
		<IAvatarGroupBase
			class={avatarGroupRecipe({ size })}
			data-shape={shape}
			people={people}
			label={label}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			max={max}
			total={total}
			countHref={countHref}
			plain={plain}
			personLabel={personLabel}
			peopleLabel={peopleLabel}
			restLabel={restLabel}
			closeLabel={closeLabel}
			size={size}
		>
			{{
				person: (face) =>
					slots.person?.({ person: face.person }) ??
					(face.person.href ? (
						<a data-slot="link" href={face.person.href}>
							<IAvatar
								alt={face.person.name}
								src={face.person.src}
								srcset={face.person.srcset}
								initials={face.person.initials}
								status={face.person.status}
								statusLabel={face.person.statusLabel}
								size={size}
								shape={shape}
								color={face.person.color ?? color}
								variant={variant}
							/>
						</a>
					) : (
						<IAvatar
							alt={face.person.name}
							src={face.person.src}
							srcset={face.person.srcset}
							initials={face.person.initials}
							status={face.person.status}
							statusLabel={face.person.statusLabel}
							size={size}
							shape={shape}
							color={face.person.color ?? color}
							variant={variant}
						/>
					)),
				popup: (popup) => (
					<IPopover id={popup.id} title={title.value} closeLabel={closeLabel}>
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
					</IPopover>
				),
			}}
		</IAvatarGroupBase>
	);
}
