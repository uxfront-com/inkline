// A harness parent. `named`, `nameless`, `word`, `icon` and `own-icon` each hold one avatar with no
// photo, which renders the same on Astro too. `photos` has a photo that loads and one that fails, from
// `src`, from the `image` slot, and from a `srcset` alone. `changes` takes photos away, adds them
// back and breaks one, and gives a status to an avatar that had none. `controls` has a link and a
// button around an avatar, `group` three avatars side by side, and `sizes` one of each size.
import { defineEmits, ref } from "@uxfront/unframework";

import IAvatar from "../../../src/components/avatar/styled/IAvatar.uf.tsx";

// 80 × 40, so an avatar has to crop it.
const PHOTO =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2280%22%20height%3D%2240%22%3E%3Crect%20width%3D%2280%22%20height%3D%2240%22%20fill%3D%22green%22%2F%3E%3C%2Fsvg%3E";
const BROKEN = "data:image/png;base64,AAAA";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export default function AvatarCase({
	scenario = "named",
}: {
	scenario?:
		| "named"
		| "nameless"
		| "word"
		| "icon"
		| "own-icon"
		| "photos"
		| "changes"
		| "controls"
		| "group"
		| "sizes";
}) {
	const emit = defineEmits<{ press: [] }>();
	const src = ref<string | undefined>(PHOTO);
	const own = ref(true);
	const ownSrc = ref<string | undefined>(PHOTO);
	const status = ref<"away" | undefined>(undefined);

	return (
		<div>
			{scenario === "named" ? (
				<IAvatar
					id="mine"
					class="extra"
					title="Ada"
					alt=" Ada Lovelace "
					initials="AL"
					status="away"
					onClick={() => emit("press")}
				/>
			) : null}
			{scenario === "nameless" ? <IAvatar alt=" " initials="ß" /> : null}
			{scenario === "word" ? (
				<IAvatar initials="AL" status="busy" statusLabel="Beschäftigt" />
			) : null}
			{scenario === "icon" ? <IAvatar alt="Design team" shape="square" /> : null}
			{scenario === "own-icon" ? (
				<IAvatar alt="Design team" status="online" statusLabel="">
					{{ icon: () => <b data-icon="">#</b> }}
				</IAvatar>
			) : null}
			{scenario === "photos" ? (
				<div>
					<IAvatar
						id="loads"
						alt="Ada Lovelace"
						initials="AL"
						src={PHOTO}
						srcset={`${PHOTO} 2x`}
						sizes="40px"
						loading="lazy"
					/>
					<IAvatar id="fails" alt="Grace Hopper" initials="GH" status="away" src={BROKEN} />
					<IAvatar id="fails-icon" alt="Guest" src={BROKEN} />
					<IAvatar id="own-loads" alt="Ada Lovelace" initials="AL" src={BROKEN}>
						{{ image: () => <img alt="" referrerpolicy="no-referrer" src={PHOTO} /> }}
					</IAvatar>
					<IAvatar id="own-fails" alt="Grace Hopper" initials="GH">
						{{ image: () => <img alt="" src={BROKEN} /> }}
					</IAvatar>
					<IAvatar id="srcset-loads" alt="Ada Lovelace" initials="AL">
						{{ image: () => <img alt="" srcset={`${PHOTO} 1x`} /> }}
					</IAvatar>
					<IAvatar id="srcset-fails" alt="Grace Hopper" initials="GH">
						{{ image: () => <img alt="" srcset={`${BROKEN} 1x`} /> }}
					</IAvatar>
				</div>
			) : null}
			{scenario === "changes" ? (
				<div>
					<IAvatar id="prop" alt="Ada Lovelace" initials="AL" src={src.value} />
					<IAvatar id="own" alt="Grace Hopper" initials="GH">
						{{ image: () => (own.value ? <img alt="" src={PHOTO} /> : null) }}
					</IAvatar>
					<IAvatar id="address" alt="Alan Turing" initials="AT">
						{{ image: () => <img alt="" src={ownSrc.value} /> }}
					</IAvatar>
					<IAvatar id="presence" alt="Mary Jackson" initials="MJ" status={status.value} />
					<button
						id="remove"
						type="button"
						onClick={() => {
							src.value = undefined;
							own.value = false;
							ownSrc.value = undefined;
						}}
					>
						Remove
					</button>
					<button
						id="add"
						type="button"
						onClick={() => {
							src.value = PHOTO;
							own.value = true;
							ownSrc.value = PHOTO;
						}}
					>
						Add
					</button>
					<button
						id="break"
						type="button"
						onClick={() => {
							src.value = BROKEN;
						}}
					>
						Break
					</button>
					<button
						id="leave"
						type="button"
						onClick={() => {
							status.value = "away";
						}}
					>
						Leave
					</button>
				</div>
			) : null}
			{scenario === "controls" ? (
				<div>
					<a href="#ada">
						<IAvatar alt="Ada Lovelace" initials="AL" />
					</a>
					<button type="button">
						<IAvatar alt="Account, Ada Lovelace" initials="AL" />
					</button>
				</div>
			) : null}
			{scenario === "group" ? (
				<div data-group="">
					<IAvatar alt="Ada Lovelace" initials="AL" />
					<IAvatar alt="Grace Hopper" initials="GH" />
					<IAvatar alt="3 more people" initials="+3" />
				</div>
			) : null}
			{scenario === "sizes" ? (
				<div>
					{sizes.map((size) => (
						<IAvatar key={size} size={size} alt="Ada Lovelace" initials="AL" status="online" />
					))}
				</div>
			) : null}
		</div>
	);
}
